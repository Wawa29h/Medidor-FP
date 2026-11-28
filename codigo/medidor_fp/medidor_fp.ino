/*
  Medidor de factor de potencia - ESP32
  Conexiones:
    ZMPT101B: VCC -> 3.3V, GND -> GND, OUT -> GPIO34
    ACS712: VCC -> 5V (VIN), GND -> GND,
        OUT -> resistencia 10k -> GPIO35, y GPIO35 -> resistencia 20k -> GND
        (el divisor evita que llegue mas de 3.3V al ESP32)
        Bornera del ACS712 en serie con el neutro (o la fase) del ventilador.
    (Alternativa) Pinza SCT-013 100A/1V (20 vueltas):
        divisor 10k-10k entre 3.3V y GND, capacitor 10uF del punto medio a GND
        cable negro -> punto medio, cable rojo -> GPIO35
    LEDs (cada uno con 220 ohm a GND):
        GPIO25 -> paso 1, GPIO26 -> paso 2,
        GPIO27 -> paso 3, GPIO14 -> paso 4  (banco de capacitores simulado)
  NO alimentes el ZMPT con 5V: su salida pasaria de 3.3V y puede danar el ESP32.

  Metodo: muestreo de v(t) e i(t) durante un numero entero de ciclos.
    P = promedio(v*i), S = Vrms*Irms, FP = P/S
  El offset DC se quita matematicamente.

  CORRECCION DE FASE (26/nov/2026): el ZMPT101B desfasa su salida, y por eso el FP salia ~0.75
  cuando el wattimetro marcaba 0.95-1.00. Ahora las muestras se guardan y el voltaje se corre FASE
  muestras respecto de la corriente antes de calcular P.
  Ajustes por el Monitor Serie (115200, terminar con Enter); se guardan en la memoria del ESP32:
    fase N      -> corrimiento en muestras (puede ser negativo)
    vcal X      -> V por cuenta          ical X -> A por cuenta
    barrido     -> imprime el FP para cada corrimiento posible (para calibrar)
    info        -> muestra los valores guardados
  Desde el 28/nov/2026 tambien (para la demostracion con bobinas):
    fpobj X     -> FP objetivo del banco de capacitores (0.50 a 0.999)
    paso X      -> microfaradios por LED (0.1 a 100)
    sim N       -> suma N bobinas SIMULADAS en paralelo (0 a 4) para bajar el FP sin conectar nada.
                   No se guarda: al reiniciar vuelve a 0. El LCD muestra "FP*" mientras hay simuladas.
    simh X      -> inductancia de cada bobina simulada en henrios (0.1 a 20), se guarda
    crudo       -> imprime una vez el centro, rms, min y max en cuentas del ADC de V e I (diagnostico)
*/

#include <Wire.h>
#include <LiquidCrystal_I2C.h>   // Libreria "LiquidCrystal I2C" (Frank de Brabander)
#include <Preferences.h>

// LCD 16x2 I2C (PCF8574T): GND->GND, VCC->5V, SDA->GPIO21, SCL->GPIO22
// Direccion tipica 0x27. Si la pantalla queda en blanco, prueba 0x3F
// y ajusta el contraste con el potenciometro azul de atras.
LiquidCrystal_I2C lcd(0x27, 16, 2);
Preferences prefs;

const int PIN_V = 34;   // solo ADC1 (GPIO32-39) funciona junto con WiFi
const int PIN_I = 35;

// ---------- CALIBRACION ----------
// Paso 1: MODO_CAL = true, mide el tomacorriente con multimetro.
//         VCAL = voltaje_multimetro / "V cuentas rms"
// Paso 2: ICAL segun el sensor de corriente:
//   ACS712 con divisor 10k/20k en la salida:
//       05B -> 0.00653    20A -> 0.0121    30A -> 0.0183
//   Pinza SCT-013 100A/1V: ICAL = 0.0806 / N (N vueltas). 20 vueltas -> 0.00403
// Calibrado el 26/nov/2026 contra el wattimetro (114.4 V, 0.368 A) en la PCB:
//   VCAL: 0.45 x 1.092 = 0.4914
//   ICAL: el sensor es el ACS712-30A, no el 05B -> 0.0183 (0.00653 x 2.80; el wattimetro dio x2.79)
// Estos son los valores de fabrica; si se cambian por el Monitor Serie, manda lo guardado.
const bool MODO_CAL = false;
float VCAL = 0.4914;    // V por cuenta (calibrado con el wattimetro: 114.4 V)
float ICAL = 0.0183;    // A por cuenta (ACS712-30A con divisor 10k/20k)
int   FASE = 0;         // corrimiento del voltaje en muestras (se calibra con "barrido")

const float FRECUENCIA = 60.0;  // Hz
const int   CICLOS     = 10;    // ~167 ms por medicion (las muestras se guardan en memoria)
const int   NMAX       = 6000;  // muestras maximas por medicion
int16_t bufV[NMAX], bufI[NMAX];
bool barrido = false;           // lo pide el comando "barrido"
bool crudo   = false;           // lo pide el comando "crudo": cuentas del ADC sin procesar (diagnostico)

// ---------- BANCO DE CAPACITORES SIMULADO (4 LEDs = 4 pasos) ----------
// El codigo calcula el capacitor necesario para llevar el FP a FP_OBJETIVO
// y enciende un LED por cada paso de C_PASO_UF que haria falta conectar.
// Supone carga inductiva (motor + bobinas), que es el caso real.
// FP_OBJETIVO y C_PASO_UF se cambian por serie ("fpobj X", "paso X") y se guardan en la memoria.
const int   LEDS[4]      = {25, 26, 27, 14};   // paso 1, 2, 3, 4
float FP_OBJETIVO  = 0.95;
float C_PASO_UF    = 5.0;                      // microfaradios por paso (LED)

// ---------- BOBINAS SIMULADAS ----------
// Cada bobina ideal de SIM_H henrios en paralelo con la red mete Q = V^2 / (2*pi*f*L) de reactiva
// y nada de potencia activa. Se suma a la Q medida y se recalculan S, I y FP.
int   SIM_N = 0;        // no se guarda en la memoria: siempre arranca sin simuladas
float SIM_H = 1.0;      // 1 H a 114 V = ~34.5 VAR y ~0.30 A

void mostrarPasos(int pasos) {
  for (int k = 0; k < 4; k++) digitalWrite(LEDS[k], k < pasos ? HIGH : LOW);
}

// covarianza entre el voltaje corrido k muestras y la corriente
double covarianza(int n, double mV, double mI, int k) {
  int a = k < 0 ? -k : 0, b = k > 0 ? n - k : n;
  if (b - a < 100) return 0;
  double s = 0;
  for (int j = a; j < b; j++) s += (bufV[j + k] - mV) * (bufI[j] - mI);
  return s / (b - a);
}

void imprimirAjustes() {
  Serial.printf("#AJUSTES vcal=%.5f ical=%.5f fase=%d fpobj=%.3f paso=%.2f sim=%d simh=%.2f\n",
                VCAL, ICAL, FASE, FP_OBJETIVO, C_PASO_UF, SIM_N, SIM_H);
}

void comandos() {
  if (!Serial.available()) return;
  String c = Serial.readStringUntil('\n'); c.trim();
  if (c.startsWith("fase ")) { FASE = c.substring(5).toInt(); prefs.putInt("fase", FASE); }
  else if (c.startsWith("vcal ")) { VCAL = c.substring(5).toFloat(); prefs.putFloat("vcal", VCAL); }
  else if (c.startsWith("ical ")) { ICAL = c.substring(5).toFloat(); prefs.putFloat("ical", ICAL); }
  else if (c.startsWith("fpobj ")) {
    float x = c.substring(6).toFloat();
    if (x >= 0.5 && x <= 0.999) { FP_OBJETIVO = x; prefs.putFloat("fpobj", x); }
  }
  else if (c.startsWith("paso ")) {
    float x = c.substring(5).toFloat();
    if (x >= 0.1 && x <= 100) { C_PASO_UF = x; prefs.putFloat("paso", x); }
  }
  else if (c.startsWith("simh ")) {
    float x = c.substring(5).toFloat();
    if (x >= 0.1 && x <= 20) { SIM_H = x; prefs.putFloat("simh", x); }
  }
  else if (c.startsWith("sim ")) {
    int x = c.substring(4).toInt();
    if (x >= 0 && x <= 4) SIM_N = x;
  }
  else if (c == "barrido") { barrido = true; }
  else if (c == "crudo") { crudo = true; return; }
  else if (c != "info") return;
  imprimirAjustes();
}

void setup() {
  for (int k = 0; k < 4; k++) pinMode(LEDS[k], OUTPUT);
  analogReadResolution(12);           // 0..4095
  analogSetAttenuation(ADC_11db);     // rango ~0..3.1 V
  Serial.begin(115200);
  Serial.setTimeout(50);
  prefs.begin("medidorfp", false);
  VCAL = prefs.getFloat("vcal", VCAL);
  ICAL = prefs.getFloat("ical", ICAL);
  FASE = prefs.getInt("fase", FASE);
  FP_OBJETIVO = prefs.getFloat("fpobj", FP_OBJETIVO);
  C_PASO_UF   = prefs.getFloat("paso", C_PASO_UF);
  SIM_H       = prefs.getFloat("simh", SIM_H);
  Serial.println("Medidor de factor de potencia (ESP32) listo");
  imprimirAjustes();

  Wire.begin(21, 22);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0); lcd.print("Medidor de FP");
  lcd.setCursor(0, 1); lcd.print("Iniciando...");
  delay(1000);
}

void loop() {
  comandos();
  unsigned long durUs = (unsigned long)(1e6 * CICLOS / FRECUENCIA);
  int n = 0;
  unsigned long t0 = micros();
  while (micros() - t0 < durUs && n < NMAX) {
    int i1 = analogRead(PIN_I);
    int v  = analogRead(PIN_V);
    int i2 = analogRead(PIN_I);        // promedio de i1,i2 queda alineado con v
    bufV[n] = v; bufI[n] = (i1 + i2) >> 1; n++;
  }
  double dtUs = (double)(micros() - t0) / n;   // tiempo entre muestras

  double sV = 0, sI = 0;
  for (int j = 0; j < n; j++) { sV += bufV[j]; sI += bufI[j]; }
  double mV = sV / n, mI = sI / n;
  double varV = 0, varI = 0;
  for (int j = 0; j < n; j++) { double a = bufV[j] - mV, b = bufI[j] - mI; varV += a * a; varI += b * b; }
  varV /= n; varI /= n;
  double vCuentas = sqrt(varV), iCuentas = sqrt(varI);

  if (crudo) {     // diagnostico: centro (offset) y amplitud rms en cuentas del ADC (0..4095)
    crudo = false;
    int vmin = 4095, vmax = 0, imin = 4095, imax = 0;
    for (int j = 0; j < n; j++) {
      if (bufV[j] < vmin) vmin = bufV[j]; if (bufV[j] > vmax) vmax = bufV[j];
      if (bufI[j] < imin) imin = bufI[j]; if (bufI[j] > imax) imax = bufI[j];
    }
    Serial.printf("#CRUDO V: centro=%.0f rms=%.2f min=%d max=%d   I: centro=%.0f rms=%.2f min=%d max=%d   n=%d\n",
                  mV, vCuentas, vmin, vmax, mI, iCuentas, imin, imax, n);
  }

  if (barrido) {   // FP sin calibrar para cada corrimiento, de -150 a +150 muestras
    barrido = false;
    Serial.printf("#BARRIDO dt_us=%.2f n=%d", dtUs, n);
    for (int k = -150; k <= 150; k += 2) Serial.printf(" %d:%.4f", k, covarianza(n, mV, mI, k) / (vCuentas * iCuentas + 1e-9));
    Serial.println();
  }

  if (MODO_CAL) {
    Serial.printf("V cuentas rms: %.2f   I cuentas rms: %.2f   muestras: %d   offsetV: %.0f  offsetI: %.0f\n",
                  vCuentas, iCuentas, n, mV, mI);
    char l1[17], l2[17];
    snprintf(l1, sizeof(l1), "CAL Vc:%-8.2f", vCuentas);
    snprintf(l2, sizeof(l2), "    Ic:%-8.2f", iCuentas);
    lcd.setCursor(0, 0); lcd.print(l1);
    lcd.setCursor(0, 1); lcd.print(l2);
    delay(500);
    return;
  }

  double cov  = covarianza(n, mV, mI, FASE);
  double Vrms = vCuentas * VCAL;
  double Irms = iCuentas * ICAL;
  double P    = fabs(cov * VCAL * ICAL);   // si sale negativo, la pinza esta al reves
  double S    = Vrms * Irms;

  // ruido sin carga o sin red: con el ACS712-30A (ICAL 0.0183) el ruido da ~0.05 A y el ZMPT ~11 V,
  // asi que debajo de 0.10 A o de 50 V se toma como 0 (si no, prenden LEDs sin carga)
  if (Irms < 0.10 || Vrms < 50) { P = 0; Irms = 0; S = 0; }
  if (Vrms < 50) Vrms = 0;

  if (P > S) P = S;                                  // FP no puede pasar de 1
  double Q = sqrt(S * S - P * P > 0 ? S * S - P * P : 0);

  // bobinas simuladas: suman reactiva (sin potencia activa); la corriente sube con la nueva S
  if (SIM_N > 0 && Vrms >= 50) {
    Q += SIM_N * Vrms * Vrms / (2 * PI * FRECUENCIA * SIM_H);
    S = sqrt(P * P + Q * Q);
    Irms = S / Vrms;
  }

  double FP = (S > 0) ? P / S : 0;
  double phi = acos(FP) * 180.0 / PI;

  // Capacitor necesario: Qc = Q - P*tan(acos(FP_OBJETIVO)),  C = Qc / (2*pi*f*V^2)
  double qObjetivo = P * tan(acos(FP_OBJETIVO));
  double qc = Q - qObjetivo;
  double cNecUF = 0;
  if (qc > 0 && Vrms > 10) cNecUF = qc / (2 * PI * FRECUENCIA * Vrms * Vrms) * 1e6;
  int pasos = (int)ceil(cNecUF / C_PASO_UF - 0.2);   // -0.2: tolerancia para no prender por ruido
  if (pasos < 0) pasos = 0;
  if (pasos > 4) pasos = 4;
  mostrarPasos(pasos);

  // Pantalla: "V:110.9 I:0.412A" / "FP:0.62 C:12.4uF"
  char l1[17], l2[17];
  snprintf(l1, sizeof(l1), "V:%-5.1f I:%5.3fA", Vrms, Irms);
  snprintf(l2, sizeof(l2), "FP%c%4.2f C:%4.1fuF", SIM_N > 0 ? '*' : ':', FP, cNecUF);   // "FP*" = con bobinas simuladas
  lcd.setCursor(0, 0); lcd.print(l1);
  lcd.setCursor(0, 1); lcd.print(l2);

  Serial.printf("V=%.1f V  I=%.3f A  P=%.1f W  S=%.1f VA  Q=%.1f VAR  FP=%.3f  phi=%.1f  C_nec=%.1f uF  pasos=%d  fase=%d  sim=%d\n",
                Vrms, Irms, P, S, Q, FP, phi, cNecUF, pasos, FASE, SIM_N);
  delay(500);
}
