// PRUEBA DE LA PLACA DEL MEDIDOR FP SIN 120 V (solo el ESP32 por USB, sin enchufar nada a la red)
// Pines de la placa MedidorFP (ESP32 de 38 pines):
//   GPIO34 = voltaje (ZMPT101B)   GPIO35 = corriente (ACS712 por el divisor R1/R2)
//   GPIO21 = SDA, GPIO22 = SCL (pantalla LCD I2C en J1)
//   GPIO25, 26, 27, 14 = LEDs D1..D4   GPIO13 = boton SW1   GPIO16..19 = reles (NO se activan en esta prueba)
// Monitor serie a 115200. Cada 2 segundos imprime un reporte. Escribe 'r' + Enter para probar los reles uno por uno
// (solo si el modulo de reles NO tiene nada de 120 V conectado).
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

const int PIN_V = 34, PIN_I = 35, PIN_BTN = 13;
const int LEDS[4] = {25, 26, 27, 14};
const int RELES[4] = {16, 17, 18, 19};
uint8_t lcdAddr = 0;
LiquidCrystal_I2C *lcd = nullptr;
int toques = 0;
bool btnAntes = true;

struct Est { float media, rms_ac; int minv, maxv; };
// N muestras de un pin: centro, ruido eficaz alrededor del centro y pico a pico
Est medir(int pin, int N = 2000) {
  static int buf[2000];
  long s = 0; int mn = 4095, mx = 0;
  for (int k = 0; k < N; k++) { int v = analogRead(pin); buf[k] = v; s += v; if (v < mn) mn = v; if (v > mx) mx = v; delayMicroseconds(80); }
  float m = (float)s / N, q = 0;
  for (int k = 0; k < N; k++) { float d = buf[k] - m; q += d * d; }
  return { m, sqrtf(q / N), mn, mx };
}

void escanearI2C() {
  Serial.print("I2C (SDA 21, SCL 22): ");
  int n = 0;
  for (uint8_t a = 1; a < 127; a++) { Wire.beginTransmission(a); if (Wire.endTransmission() == 0) { Serial.printf("0x%02X ", a); n++; if (!lcdAddr && (a == 0x27 || a == 0x3F)) lcdAddr = a; } }
  Serial.println(n ? "" : "NADA (revisa J1, cables SDA/SCL y que la pantalla tenga 5 V)");
}

void setup() {
  Serial.begin(115200);
  delay(800);
  Serial.println("\n=== PRUEBA MEDIDOR FP (sin 120 V) ===");
  analogReadResolution(12);
  analogSetPinAttenuation(PIN_V, ADC_11db);
  analogSetPinAttenuation(PIN_I, ADC_11db);
  pinMode(PIN_BTN, INPUT_PULLUP);
  for (int p : LEDS) { pinMode(p, OUTPUT); digitalWrite(p, LOW); }
  for (int p : RELES) pinMode(p, INPUT);   // reles sueltos: no se activan
  Wire.begin(21, 22);
  escanearI2C();
  if (lcdAddr) {
    lcd = new LiquidCrystal_I2C(lcdAddr, 16, 2);
    lcd->init(); lcd->backlight(); lcd->setCursor(0, 0); lcd->print("PRUEBA MEDIDOR"); lcd->setCursor(0, 1); lcd->print("LCD OK 0x"); lcd->print(lcdAddr, HEX);
    Serial.printf("Pantalla en 0x%02X: deberia decir PRUEBA MEDIDOR / LCD OK\n", lcdAddr);
  }
  // LEDs uno por uno
  Serial.println("LEDs: D1 (GPIO25), D2 (26), D3 (27), D4 (14) se prenden en orden...");
  for (int k = 0; k < 4; k++) { digitalWrite(LEDS[k], HIGH); delay(400); digitalWrite(LEDS[k], LOW); }
  for (int p : LEDS) digitalWrite(p, HIGH); delay(500); for (int p : LEDS) digitalWrite(p, LOW);
  Serial.println("Aprieta el boton SW1 cuando quieras: cada toque se cuenta en el reporte.\n");
}

unsigned long tRep = 0;
void loop() {
  bool b = digitalRead(PIN_BTN);
  if (btnAntes && !b) { toques++; delay(30); }
  btnAntes = b;
  digitalWrite(LEDS[toques % 4], HIGH);   // cada toque mueve el LED encendido
  for (int k = 0; k < 4; k++) if (k != toques % 4) digitalWrite(LEDS[k], LOW);

  if (Serial.available() && Serial.read() == 'r') {
    Serial.println("Reles: IN1..IN4 se activan 0.5 s cada uno (debes oir el clic)");
    for (int p : RELES) { pinMode(p, OUTPUT); digitalWrite(p, LOW); delay(500); digitalWrite(p, HIGH); delay(300); pinMode(p, INPUT); }
  }

  if (millis() - tRep > 2000) {
    tRep = millis();
    Est v = medir(PIN_V), i = medir(PIN_I);
    float vI = i.media * 3.3f / 4095.0f;
    Serial.printf("GPIO34 (voltaje):   centro %4.0f  ruido %5.1f rms  pico-pico %4d   %s\n", v.media, v.rms_ac, v.maxv - v.minv,
                  v.media < 100 ? "<- casi 0: ZMPT sin 3V3, OUT suelto o mal orden de pines" : v.media > 4000 ? "<- saturado: revisa el ZMPT" : "ok");
    Serial.printf("GPIO35 (corriente): centro %4.0f  ruido %5.1f rms  pico-pico %4d   ~%.2f V  %s\n", i.media, i.rms_ac, i.maxv - i.minv, vI,
                  i.media < 100 ? "<- casi 0: ACS sin 5V, R1 suelta o mal orden de pines" : i.media > 3000 ? "<- muy alto: ¿falta R2 (20k)?" : "ok");
    Serial.printf("Boton SW1: %s, toques: %d\n\n", b ? "suelto" : "APRETADO", toques);
    if (lcd) { lcd->setCursor(0, 0); lcd->printf("V%4.0f I%4.0f   ", v.media, i.media); lcd->setCursor(0, 1); lcd->printf("ruido %3.0f %3.0f  ", v.rms_ac, i.rms_ac); }
  }
}
