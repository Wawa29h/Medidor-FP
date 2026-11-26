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
*/

#include <Wire.h>
#include <LiquidCrystal_I2C.h>   // Libreria "LiquidCrystal I2C" (Frank de Brabander)

// LCD 16x2 I2C (PCF8574T): GND->GND, VCC->5V, SDA->GPIO21, SCL->GPIO22
// Direccion tipica 0x27. Si la pantalla queda en blanco, prueba 0x3F
// y ajusta el contraste con el potenciometro azul de atras.
LiquidCrystal_I2C lcd(0x27, 16, 2);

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
const bool MODO_CAL = false;
float VCAL = 0.4914;    // V por cuenta (calibrado con el wattimetro: 114.4 V)
float ICAL = 0.0183;    // A por cuenta (ACS712-30A con divisor 10k/20k)

const float FRECUENCIA = 60.0;  // Hz
const int   CICLOS     = 20;    // ~333 ms por medicion

// ---------- BANCO DE CAPACITORES SIMULADO (4 LEDs = 4 pasos) ----------
// El codigo calcula el capacitor necesario para llevar el FP a FP_OBJETIVO
// y enciende un LED por cada paso de C_PASO_UF que haria falta conectar.
// Supone carga inductiva (motor + bobinas), que es el caso real.
const int   LEDS[4]      = {25, 26, 27, 14};   // paso 1, 2, 3, 4
const float FP_OBJETIVO  = 0.95;
const float C_PASO_UF    = 5.0;                // microfaradios por paso (LED)

void mostrarPasos(int pasos) {
  for (int k = 0; k < 4; k++) digitalWrite(LEDS[k], k < pasos ? HIGH : LOW);
}

void setup() {
  for (int k = 0; k < 4; k++) pinMode(LEDS[k], OUTPUT);
  analogReadResolution(12);           // 0..4095
  analogSetAttenuation(ADC_11db);     // rango ~0..3.1 V
  Serial.begin(115200);
  Serial.println("Medidor de factor de potencia (ESP32) listo");

  Wire.begin(21, 22);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0); lcd.print("Medidor de FP");
  lcd.setCursor(0, 1); lcd.print("Iniciando...");
  delay(1000);
}

void loop() {
  unsigned long durUs = (unsigned long)(1e6 * CICLOS / FRECUENCIA);
  int64_t sV = 0, sI = 0, sVV = 0, sII = 0, sVI = 0;   // 64 bits: muchas muestras
  int64_t n = 0;

  unsigned long t0 = micros();
  while (micros() - t0 < durUs) {
    int i1 = analogRead(PIN_I);
    int v  = analogRead(PIN_V);
    int i2 = analogRead(PIN_I);        // promedio de i1,i2 queda alineado con v
    int vc = v - 2048;
    int ic = ((i1 + i2) >> 1) - 2048;
    sV  += vc;  sI += ic;
    sVV += (int64_t)vc * vc;
    sII += (int64_t)ic * ic;
    sVI += (int64_t)vc * ic;
    n++;
  }

  double mV = (double)sV / n, mI = (double)sI / n;
  double varV = (double)sVV / n - mV * mV;
  double varI = (double)sII / n - mI * mI;
  double cov  = (double)sVI / n - mV * mI;

  double vCuentas = sqrt(varV > 0 ? varV : 0);
  double iCuentas = sqrt(varI > 0 ? varI : 0);

  if (MODO_CAL) {
    Serial.printf("V cuentas rms: %.2f   I cuentas rms: %.2f   muestras: %lld   offsetV: %.0f  offsetI: %.0f\n",
                  vCuentas, iCuentas, n, mV + 2048, mI + 2048);
    char l1[17], l2[17];
    snprintf(l1, sizeof(l1), "CAL Vc:%-8.2f", vCuentas);
    snprintf(l2, sizeof(l2), "    Ic:%-8.2f", iCuentas);
    lcd.setCursor(0, 0); lcd.print(l1);
    lcd.setCursor(0, 1); lcd.print(l2);
    delay(500);
    return;
  }

  double Vrms = vCuentas * VCAL;
  double Irms = iCuentas * ICAL;
  double P    = fabs(cov * VCAL * ICAL);   // si sale negativo, la pinza esta al reves
  double S    = Vrms * Irms;

  // ruido sin carga o sin red: con el ACS712-30A (ICAL 0.0183) el ruido da ~0.05 A y el ZMPT ~11 V,
  // asi que debajo de 0.10 A o de 50 V se toma como 0 (si no, prenden LEDs sin carga)
  if (Irms < 0.10 || Vrms < 50) { P = 0; Irms = 0; S = 0; }
  if (Vrms < 50) Vrms = 0;

  double FP = (S > 0) ? P / S : 0;
  if (FP > 1) FP = 1;
  double Q   = sqrt(S * S - P * P > 0 ? S * S - P * P : 0);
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
  snprintf(l2, sizeof(l2), "FP:%4.2f C:%4.1fuF", FP, cNecUF);
  lcd.setCursor(0, 0); lcd.print(l1);
  lcd.setCursor(0, 1); lcd.print(l2);

  Serial.printf("V=%.1f V  I=%.3f A  P=%.1f W  S=%.1f VA  Q=%.1f VAR  FP=%.3f  phi=%.1f  C_nec=%.1f uF  pasos=%d\n",
                Vrms, Irms, P, S, Q, FP, phi, cNecUF, pasos);
  delay(500);
}
