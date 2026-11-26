// Medidor y corrector de factor de potencia (ESP32): placa base de UNA cara para planchar.
// El ESP32 (38 pines, USB-C), el ZMPT101B y el ACS712 van en tiras hembra; la placa lleva el divisor R1/R2 del ACS712,
// los filtros C4/C5 de GPIO34/35, los desacoples C1/C2/C3, 4 LEDs con su resistencia, el pulsador y los conectores
// J1 (LCD I2C) y J2 (modulo de 4 reles, opcional).
// 120 V DENTRO de la placa (opcion elegida): J3 = entrada de red (fase y neutro), F1 = portafusible 5x20 (1 A),
// J4 = salida al ZMPT101B, J5 = salida al ACS712 (fase) y al motor (neutro). Pistas de 2 mm, >= 2.5 mm entre fase
// y neutro y >= 6 mm entre 120 V y la parte de 3.3/5 V (lo verifica rutear.js).
// Conexiones sacadas del documento "PCB del medidor y corrector de factor de potencia (ESP32)" del 20/nov/2026.
// Mismo formato que las otras placas (el que Fusion abre): EAGLE 9.6.2, libreria propia embebida.
// Ejecutar:  node generar.js   -> ../MedidorFP.sch
const fs = require("fs");
const path = require("path");

const G = 2.54;
const f = (v) => (+(+v).toFixed(4)).toString();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const W = (x1, y1, x2, y2, layer, w = 0.2032, extra = "") =>
  `<wire x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" width="${w}" layer="${layer}"${extra}/>`;
const rect = (x1, y1, x2, y2, layer, w = 0.2032) => [W(x1, y1, x2, y1, layer, w), W(x2, y1, x2, y2, layer, w), W(x2, y2, x1, y2, layer, w), W(x1, y2, x1, y1, layer, w)];
const T = (x, y, s, size, layer, rot) => `<text x="${f(x)}" y="${f(y)}" size="${size}" layer="${layer}"${rot ? ` rot="${rot}"` : ""}>${esc(s)}</text>`;
const circle = (x, y, r, layer, w = 0.2032) => `<circle x="${f(x)}" y="${f(y)}" radius="${f(r)}" width="${w}" layer="${layer}"/>`;
const pad = (n, x, y, drill, dia, sq = false) => `<pad name="${esc(n)}" x="${f(x)}" y="${f(y)}" drill="${drill}" diameter="${dia}"${sq ? ' shape="square"' : ""}/>`;
const pkg = (name, body) => [`<package name="${name}">`, ...body, "</package>"].join("\n");
const NAME = (x, y) => T(x, y, ">NAME", 1.27, 25);

// ================================================================ huellas (THT, pads grandes para planchar)
const CW = 0.8 * 0.78;
// tira 1xN a 2.54 mm. body = [ancho, largo, dir]: el modulo se extiende hacia +y (dir +1) desde 2.5 mm detras de los pines
function header(name, labels, body) {
  const w = (labels.length - 1) * 2.54, b = [];
  labels.forEach((l, i) => b.push(pad(String(i + 1), -w / 2 + i * 2.54, 0, 1.0, 1.9, i === 0)));
  if (body) {
    const [bw, bh, dir] = body;
    b.push(...rect(-bw / 2, dir > 0 ? -2.5 : 2.5, bw / 2, dir > 0 ? bh - 2.5 : -(bh - 2.5), 21));
    labels.forEach((l, i) => { const L = l.length * CW; b.push(T(-w / 2 + i * 2.54 + 0.4, dir > 0 ? 1.6 : -1.6 - L, l, 0.8, 21, "R90")); });
    b.push(NAME(-bw / 2 + 0.8, dir > 0 ? bh - 4.5 : -(bh - 3.0)));
  } else {
    b.push(...rect(-w / 2 - 1.27, -1.27, w / 2 + 1.27, 1.27, 21));
    labels.forEach((l, i) => { const L = l.length * CW; b.push(T(-w / 2 + i * 2.54 + 0.4, -1.8 - L, l, 0.8, 21, "R90")); });
    b.push(NAME(-w / 2 - 1.27, 1.8));
  }
  return pkg(name, b);
}
// ESP32 de 38 pines (19 por lado), USB-C, visto desde arriba con el USB hacia -y (abajo). De la foto del usuario en la
// protoboard (25/nov): pines en las columnas B e I = 22.86 mm entre filas. Orden de pines = DevKitC / NodeMCU-32S de 38.
// Fila izquierda de arriba a abajo: pads 1..19. Fila derecha de arriba a abajo: pads 20..38.
const ESP_IZQ = ["3V3", "EN", "VP", "VN", "34", "35", "32", "33", "25", "26", "27", "14", "12", "GND", "13", "SD2", "SD3", "CMD", "5V"];
const ESP_DER = ["GND", "23", "22", "TX", "RX", "21", "GND", "19", "18", "5", "17", "16", "4", "0", "2", "15", "SD1", "SD0", "CLK"];
const ESP_SEP = 22.86;
const espPad = (k) => (k <= 19 ? [-ESP_SEP / 2, 22.86 - (k - 1) * 2.54] : [ESP_SEP / 2, 22.86 - (k - 20) * 2.54]);
const ESP_PKG = (() => {
  const b = [];
  for (let k = 1; k <= 38; k++) { const [x, y] = espPad(k); b.push(pad(String(k), x, y, 1.0, 1.9, k === 1)); }
  b.push(...rect(-13.2, -24.9, 13.2, 26.9, 21), ...rect(-4.5, -24.9, 4.5, -19.5, 21), T(-2.6, -22.9, "USB", 1.0, 21),
    ...rect(-9, 20.2, 9, 26.4, 21), T(-4.5, 22.9, "ANTENA", 1.0, 21));
  for (let k = 1; k <= 38; k++) { const [x, y] = espPad(k), s = k <= 19 ? ESP_IZQ[k - 1] : ESP_DER[k - 20];
    b.push(T(x < 0 ? x + 1.4 : x - 1.4 - s.length * CW, y - 0.4, s, 0.8, 21)); }
  b.push(NAME(-6, 0));
  return pkg("ESP32_DEVKIT38", b);
})();

const PACKAGES = [
  ESP_PKG,
  // ZMPT101B azul (~49.5 x 19.4 mm): tira de 4 en un extremo, bornera verde de 120 V en el otro (SUPUESTO: medir)
  // MONTADOS BOCA ABAJO (componentes hacia la placa, bornera verde hacia el borde izquierdo): visto desde arriba de la placa
  // el orden de los pines queda al reves del que se lee en el modulo (VCC OUT GND GND -> GND GND OUT VCC)
  header("MOD_ZMPT101B", ["GND", "GND", "OUT", "VCC"], [19.4, 49.5, +1]),
  // ACS712 (~31 x 13 mm): tira de 3 en un extremo, bornera de 120 V en el otro
  header("MOD_ACS712", ["GND", "OUT", "VCC"], [13, 31, +1]),   // boca abajo: VCC OUT GND -> GND OUT VCC
  header("CON4_LCD", ["GND", "VCC", "SDA", "SCL"]),
  header("CON6_RELE", ["VCC", "GND", "IN1", "IN2", "IN3", "IN4"]),
  // Bornera KF7.62 de 2 tornillos (KEFA, plano del usuario): 7.62 mm entre patas, agujero 1.5 mm, cuerpo 15.24 x 12 mm,
  // patas a 2 mm de la cara de atras. El frente (entrada del cable) queda hacia +y de la huella: girada 90, mira a -x.
  pkg("KF762_2P", [pad("1", -3.81, 0, 1.5, 3.2), pad("2", 3.81, 0, 1.5, 3.2), ...rect(-7.62, -2, 7.62, 10, 21),
    W(-7.62, 8.5, 7.62, 8.5, 21), T(-5.6, -1.6, "1", 1.0, 21), NAME(-7.62, 10.4)]),
  // Portafusible 5x20 para PCB con tapa, patas a 22.5 mm (SUPUESTO: medir el tuyo)
  pkg("FUSE_5X20", [pad("1", -11.25, 0, 1.3, 3.0), pad("2", 11.25, 0, 1.3, 3.0), ...rect(-15, -4.75, 15, 4.75, 21),
    ...rect(-10, -2.5, 10, 2.5, 21), T(-3, -0.6, "1 A", 1.27, 21), NAME(-15, 5.2)]),
  // Resistencia 1/4 W (0207) a 10.16 mm
  pkg("R0207_10", [pad("1", -5.08, 0, 0.9, 2.0), pad("2", 5.08, 0, 0.9, 2.0), ...rect(-3.15, -1.25, 3.15, 1.25, 21), NAME(-3.15, 1.7)]),
  // Capacitor ceramico, patas a 5.08 mm
  pkg("C050-025X050", [pad("1", -2.54, 0, 0.8, 1.8), pad("2", 2.54, 0, 0.8, 1.8), ...rect(-2.5, -1.25, 2.5, 1.25, 21), NAME(-2.5, 1.7)]),
  // Electrolitico 10 uF 16 V (5-6.3 mm), patas a 2.5 mm
  pkg("E2.5-6.3", [pad("+", -1.25, 0, 0.8, 1.7, true), pad("-", 1.25, 0, 0.8, 1.7), circle(0, 0, 3.15, 21),
    T(-2.9, 0.9, "+", 1.27, 21), NAME(-3.15, 3.6)]),
  // LED 5 mm, patas a 2.54 mm; catodo K = pad cuadrado (lado plano)
  pkg("LED5MM", [pad("A", -1.27, 0, 0.8, 1.7), pad("K", 1.27, 0, 0.8, 1.7, true), circle(0, 0, 2.9, 21),
    W(2.3, -1.75, 2.3, 1.75, 21, 0.3), NAME(-2.9, 3.3)]),
  // Pulsador 6x6 mm de 4 patas (6.5 x 4.5 mm). Se usan dos patas en diagonal (1 y 4): funciona girado de cualquier forma
  pkg("TACT6X6", [pad("1", -3.25, 2.25, 1.0, 2.0), pad("2", 3.25, 2.25, 1.0, 2.0), pad("3", -3.25, -2.25, 1.0, 2.0), pad("4", 3.25, -2.25, 1.0, 2.0),
    ...rect(-3, -3, 3, 3, 21), circle(0, 0, 1.75, 21), NAME(-3, 3.6)]),
];

// ================================================================ simbolos (pins: [nombre, x, y, rot])
const SYM = {};
function sym(key, body, pins, box) {
  SYM[key] = {
    box,
    pins: Object.fromEntries(pins.map(([n, x, y, rot]) => [n, [x, y, rot || "R0"]])),
    xml: [`<symbol name="${key}">`, ...body,
      ...pins.map(([n, x, y, rot, len = "short", vis = "off"]) =>
        `<pin name="${esc(n)}" x="${f(x)}" y="${f(y)}" visible="${vis}" length="${len}" direction="pas"${rot ? ` rot="${rot}"` : ""}/>`),
      "</symbol>"].join("\n"),
  };
}
function box(key, left, right, wg = 8) {
  const n = Math.max(left.length, right.length), top = Math.floor((n - 1) / 2), hw = (wg / 2) * G;
  const y0 = top * G + G, y1 = (top - n + 1) * G - G;
  sym(key, [...rect(-hw, y1, hw, y0, 94, 0.4064)], [
    ...left.map((p, i) => [p, -hw - G, (top - i) * G, null, "short", "pin"]),
    ...right.map((p, i) => [p, hw + G, (top - i) * G, "R180", "short", "pin"]),
  ], { hw: wg / 2 + 0, top: top + 1, bottom: top - n });
}
box("ESP32", ["5V", "3V3", "GND", "GPIO34", "GPIO35", "GPIO13"],
  ["GPIO21", "GPIO22", "GPIO25", "GPIO26", "GPIO27", "GPIO14", "GPIO16", "GPIO17", "GPIO18", "GPIO19"], 10);
box("ZMPT101B", [], ["VCC", "OUT", "GND"]);
box("ACS712", [], ["VCC", "OUT", "GND"]);
box("LCD_I2C", ["GND", "VCC", "SDA", "SCL"], []);
box("RELES", ["VCC", "GND", "IN1", "IN2", "IN3", "IN4"], []);
sym("BORNERA2", [...rect(-2.54, -5.08, 2.54, 2.54, 94, 0.254)],
  [["1", 7.62, 0, "R180", "middle", "pin"], ["2", 7.62, -2.54, "R180", "middle", "pin"]]);
sym("R", [...rect(-2.54, -0.889, 2.54, 0.889, 94, 0.254)], [["1", -5.08, 0], ["2", 5.08, 0, "R180"]]);
sym("F", [...rect(-2.54, -0.889, 2.54, 0.889, 94, 0.254), W(-2.54, 0, 2.54, 0, 94, 0.1524)], [["1", -5.08, 0], ["2", 5.08, 0, "R180"]]);
sym("C", [W(0, 2.54, 0, 0.508, 94, 0.1524), W(-1.524, 0.508, 1.524, 0.508, 94, 0.254), W(-1.524, -0.508, 1.524, -0.508, 94, 0.254),
  W(0, -0.508, 0, -2.54, 94, 0.1524)], [["1", 0, 5.08, "R270"], ["2", 0, -5.08, "R90"]]);
sym("CPOL", [W(0, 2.54, 0, 0.762, 94, 0.1524), ...rect(-1.524, 0.254, 1.524, 0.762, 94, 0.254),
  '<rectangle x1="-1.524" y1="-0.762" x2="1.524" y2="-0.254" layer="94"/>', W(0, -0.254, 0, -2.54, 94, 0.1524),
  T(-2.6, 1.0, "+", 1.27, 94)], [["+", 0, 5.08, "R270"], ["-", 0, -5.08, "R90"]]);
sym("LED", [W(-2.54, 0, -1.27, 0, 94, 0.1524), W(-1.27, 1.27, -1.27, -1.27, 94, 0.254), W(-1.27, 1.27, 1.27, 0, 94, 0.254),
  W(-1.27, -1.27, 1.27, 0, 94, 0.254), W(1.27, 1.27, 1.27, -1.27, 94, 0.254), W(1.27, 0, 2.54, 0, 94, 0.1524),
  W(0, 1.6, 1.0, 2.6, 94, 0.1524), W(1.0, 1.6, 2.0, 2.6, 94, 0.1524)], [["A", -5.08, 0], ["K", 5.08, 0, "R180"]]);
sym("PULSADOR", [W(-2.54, 0, -1.6, 0, 94, 0.1524), W(-1.6, 0, 1.6, 1.2, 94, 0.254), W(1.6, 0, 2.54, 0, 94, 0.1524),
  W(0, 0.6, 0, 2.0, 94, 0.1524), W(-1.2, 2.0, 1.2, 2.0, 94, 0.254)], [["1", -5.08, 0], ["2", 5.08, 0, "R180"]]);
sym("PUENTE", [W(-2.54, 0, 2.54, 0, 94, 0.254, ' curve="-120"')], [["1", -5.08, 0], ["2", 5.08, 0, "R180"]]);

// puentes de alambre (placa de una cara): los define rutear.js en puentes.json [{name, net, len}]
const PUENTES = fs.existsSync(path.join(__dirname, "puentes.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "puentes.json"), "utf8")) : [];
for (const L of new Set(PUENTES.map((p) => p.len))) PACKAGES.push(pkg(`PUENTE_${L}`, [pad("1", -L / 2, 0, 0.8, 1.7), pad("2", L / 2, 0, 0.8, 1.7),
  W(-L / 2 + 0.9, 0, L / 2 - 0.9, 0, 21, 0.3), NAME(-L / 2, 1.2)]));

// ================================================================ devicesets: nombre -> [simbolo, prefijo, huella, {pin: pad(s)}]
const DEVSETS = {
  ESP32_DEVKIT38: ["ESP32", "U", "ESP32_DEVKIT38", { "5V": "19", "3V3": "1", GND: "14 20 26", GPIO34: "5", GPIO35: "6", GPIO13: "15",
    GPIO21: "25", GPIO22: "22", GPIO25: "9", GPIO26: "10", GPIO27: "11", GPIO14: "12",
    GPIO16: "31", GPIO17: "30", GPIO18: "28", GPIO19: "27" }],
  ZMPT101B: ["ZMPT101B", "U", "MOD_ZMPT101B", { GND: "1 2", OUT: "3", VCC: "4" }],
  ACS712: ["ACS712", "U", "MOD_ACS712", { GND: "1", OUT: "2", VCC: "3" }],
  CON_LCD: ["LCD_I2C", "J", "CON4_LCD", { GND: "1", VCC: "2", SDA: "3", SCL: "4" }],
  CON_RELES: ["RELES", "J", "CON6_RELE", { VCC: "1", GND: "2", IN1: "3", IN2: "4", IN3: "5", IN4: "6" }],
  BORNERA_120V: ["BORNERA2", "J", "KF762_2P", { 1: "1", 2: "2" }],
  FUSIBLE: ["F", "F", "FUSE_5X20", { 1: "1", 2: "2" }],
  R: ["R", "R", "R0207_10", { 1: "1", 2: "2" }],
  C_CERAMICO: ["C", "C", "C050-025X050", { 1: "1", 2: "2" }],
  C_ELECTRO: ["CPOL", "C", "E2.5-6.3", { "+": "+", "-": "-" }],
  LED: ["LED", "D", "LED5MM", { A: "A", K: "K" }],
  PULSADOR: ["PULSADOR", "SW", "TACT6X6", { 1: "1", 2: "4" }],
  ...Object.fromEntries([...new Set(PUENTES.map((p) => p.len))].map((L) => [`PUENTE_${L}MM`, ["PUENTE", "JP", `PUENTE_${L}`, { 1: "1", 2: "2" }]])),
};

// ================================================================ piezas: nombre -> [deviceset, valor, gx, gy, rot] (grilla de 0.1" del esquema)
const parts = {
  // 120 V
  J3: ["BORNERA_120V", "RED 120V", 0, 72, 0],
  J4: ["BORNERA_120V", "A ZMPT101B", 0, 60, 0],
  J5: ["BORNERA_120V", "A ACS712/MOTOR", 0, 48, 0],
  F1: ["FUSIBLE", "1A 5x20", 24, 72, 0],
  // modulos
  U2: ["ZMPT101B", "ZMPT101B", 0, 30, 0],
  U3: ["ACS712", "ACS712-30A", 0, 12, 0],
  U1: ["ESP32_DEVKIT38", "ESP32 38 PINES", 64, 34, 0],
  J1: ["CON_LCD", "LCD I2C", 112, 76, 0],
  J2: ["CON_RELES", "MODULO 4 RELES", 112, 58, 0],
  // divisor y filtros analogicos
  R1: ["R", "10k", 30, 20, 0],
  R2: ["R", "20k", 30, 8, 0],
  C4: ["C_CERAMICO", "10nF", 44, 26, 0],
  C5: ["C_CERAMICO", "10nF", 44, 12, 0],
  // desacoples
  C1: ["C_CERAMICO", "100nF", 30, 40, 0],
  C2: ["C_CERAMICO", "100nF", 44, 40, 0],
  C3: ["C_ELECTRO", "10uF 16V", 44, 54, 0],
  // LEDs y pulsador
  R3: ["R", "220R", 112, 40, 0], D1: ["LED", "BOBINA 1", 128, 40, 0],
  R4: ["R", "220R", 112, 32, 0], D2: ["LED", "BOBINA 2", 128, 32, 0],
  R5: ["R", "220R", 112, 24, 0], D3: ["LED", "BOBINA 3", 128, 24, 0],
  R6: ["R", "220R", 112, 16, 0], D4: ["LED", "FP >= 0.95", 128, 16, 0],
  SW1: ["PULSADOR", "BOTON", 112, 6, 0],
};
PUENTES.forEach((p, k) => { parts[p.name] = [`PUENTE_${p.len}MM`, `PUENTE ${p.len} mm`, (k % 6) * 22, -10 - Math.floor(k / 6) * 6, 0]; });

// ================================================================ redes: nombre -> [[pieza, pin], ...]
const NETS = {
  // 120 V
  L_IN: [["J3", "1"], ["F1", "1"]],
  FASE: [["F1", "2"], ["J4", "1"], ["J5", "2"]],     // J5: pin 2 = fase (al ACS712)
  NEUTRO: [["J3", "2"], ["J4", "2"], ["J5", "1"]],   // J5: pin 1 = neutro (al motor)
  // alimentacion
  "5V": [["U1", "5V"], ["U3", "VCC"], ["J1", "VCC"], ["J2", "VCC"], ["C2", "1"], ["C3", "+"]],
  "3V3": [["U1", "3V3"], ["U2", "VCC"], ["C1", "1"]],
  GND: [["U1", "GND"], ["U2", "GND"], ["U3", "GND"], ["J1", "GND"], ["J2", "GND"], ["R2", "2"],
    ["C1", "2"], ["C2", "2"], ["C3", "-"], ["C4", "2"], ["C5", "2"],
    ["D1", "K"], ["D2", "K"], ["D3", "K"], ["D4", "K"], ["SW1", "2"]],
  // analogicas
  V_SENSE: [["U2", "OUT"], ["U1", "GPIO34"], ["C4", "1"]],
  I_RAW: [["U3", "OUT"], ["R1", "1"]],
  I_SENSE: [["R1", "2"], ["R2", "1"], ["U1", "GPIO35"], ["C5", "1"]],
  // I2C
  SDA: [["U1", "GPIO21"], ["J1", "SDA"]],
  SCL: [["U1", "GPIO22"], ["J1", "SCL"]],
  // LEDs y boton
  LED1: [["U1", "GPIO25"], ["R3", "1"]], LED1_A: [["R3", "2"], ["D1", "A"]],
  LED2: [["U1", "GPIO26"], ["R4", "1"]], LED2_A: [["R4", "2"], ["D2", "A"]],
  LED3: [["U1", "GPIO27"], ["R5", "1"]], LED3_A: [["R5", "2"], ["D3", "A"]],
  LED4: [["U1", "GPIO14"], ["R6", "1"]], LED4_A: [["R6", "2"], ["D4", "A"]],
  BTN: [["U1", "GPIO13"], ["SW1", "1"]],
  // reles (opcional)
  RELE1: [["U1", "GPIO16"], ["J2", "IN1"]],
  RELE2: [["U1", "GPIO17"], ["J2", "IN2"]],
  RELE3: [["U1", "GPIO18"], ["J2", "IN3"]],
  RELE4: [["U1", "GPIO19"], ["J2", "IN4"]],
};
for (const p of PUENTES) NETS[p.net].push([p.name, "1"], [p.name, "2"]);
const HV = new Set(["L_IN", "FASE", "NEUTRO"]);
const ANALOG = new Set(["V_SENSE", "I_RAW", "I_SENSE"]);

// ================================================================ geometria del esquema: cada pata -> cable corto + etiqueta
const STUB = 3;
const ROT = { 0: ([x, y]) => [x, y], 90: ([x, y]) => [-y, x], 180: ([x, y]) => [-x, -y], 270: ([x, y]) => [y, -x] };
const DIR = { 0: [-1, 0], 90: [0, -1], 180: [1, 0], 270: [0, 1] };
function pinGeo(pn, pin) {
  const [ds, , gx, gy, r] = parts[pn];
  const p = SYM[DEVSETS[ds][0]].pins[pin];
  if (!p) throw new Error(`${pn} no tiene pin ${pin}`);
  const [x, y] = ROT[r](p);
  const at = [Math.round(gx + x / G), Math.round(gy + y / G)];
  const d = DIR[(+p[2].slice(1) + r) % 360];
  return { at, end: [at[0] + d[0] * STUB, at[1] + d[1] * STUB], d };
}
const nets = {};
for (const [name, list] of Object.entries(NETS)) nets[name] = list.map(([pn, pin]) => ({ pins: [[pn, pin]], ...pinGeo(pn, pin) }));

const errs = [];
const used = new Set();
for (const [, segs] of Object.entries(nets)) for (const s of segs) {
  const r = s.pins[0].join(".");
  if (used.has(r)) errs.push(`${r} usado dos veces`);
  used.add(r);
}
for (const [pn, [ds]] of Object.entries(parts)) for (const pin of Object.keys(SYM[DEVSETS[ds][0]].pins))
  if (!used.has(`${pn}.${pin}`)) errs.push(`${pn}.${pin} sin conectar`);
const allSegs = Object.entries(nets).flatMap(([n, ss]) => ss.map((s) => ({ n, s })));
const onSeg = ([x, y], [x1, y1], [x2, y2]) => (x1 === x2 && x === x1 && y >= Math.min(y1, y2) && y <= Math.max(y1, y2)) ||
  (y1 === y2 && y === y1 && x >= Math.min(x1, x2) && x <= Math.max(x1, x2));
for (const a of allSegs) for (const b of allSegs) if (a !== b)
  for (const pt of [b.s.at, b.s.end]) if (onSeg(pt, a.s.at, a.s.end)) errs.push(`${a.n} (${a.s.pins[0].join(".")}) toca a ${b.n} (${b.s.pins[0].join(".")})`);
for (const [n, ss] of Object.entries(nets)) if (ss.length < 2) errs.push(`red ${n} con una sola pata`);
if (errs.length) { console.error("ERRORES EN EL ESQUEMA:\n  " + [...new Set(errs)].join("\n  ")); process.exit(1); }

// ================================================================ XML
const labelXml = (s) => {
  const [x, y] = s.end, rot = s.d[0] < 0 ? "R180" : s.d[0] > 0 ? "" : s.d[1] > 0 ? "R90" : "R270";
  return `<label x="${f(x * G)}" y="${f(y * G)}" size="1.778" layer="95"${rot ? ` rot="${rot}"` : ""}/>`;
};
const netXml = Object.entries(nets).map(([name, segs]) => `<net name="${esc(name)}" class="${HV.has(name) ? 1 : 0}">` + segs.map((s) =>
  `<segment><pinref part="${s.pins[0][0]}" gate="G$1" pin="${esc(s.pins[0][1])}"/>` +
  W(s.at[0] * G, s.at[1] * G, s.end[0] * G, s.end[1] * G, 91, 0.1524) + labelXml(s) + "</segment>").join("") + "</net>");

function instanceXml(n) {
  const [ds, , gx, gy, r] = parts[n];
  const s = DEVSETS[ds][0], X = gx * G, Y = gy * G, bx = SYM[s].box;
  let at;
  if (bx) at = [["NAME", X - bx.hw * G, Y + (bx.top + 0.4) * G], ["VALUE", X - bx.hw * G, Y + (bx.bottom - 1.0) * G]];
  else if (s === "BORNERA2") at = [["NAME", X - 2.54, Y + 3.3], ["VALUE", X - 2.54, Y - 7.6]];
  else if (s === "C" || s === "CPOL") at = [["NAME", X + 2.0, Y + 0.8], ["VALUE", X + 2.0, Y - 2.4]];
  else at = [["NAME", X - 3.81, Y + 1.8], ["VALUE", X - 3.81, Y - 3.6]];
  const a = at.map(([nm, x, y]) => `<attribute name="${nm}" x="${f(x)}" y="${f(y)}" size="1.778" layer="${nm === "NAME" ? 95 : 96}"/>`).join("");
  return `<instance part="${n}" gate="G$1" x="${f(X)}" y="${f(Y)}"${r ? ` rot="R${r}"` : ""} smashed="yes">${a}</instance>`;
}
const devsetXml = Object.entries(DEVSETS).map(([n, [s, pre, pk, map]]) =>
  `<deviceset name="${esc(n)}" prefix="${pre}" uservalue="yes"><gates><gate name="G$1" symbol="${esc(s)}" x="0" y="0"/></gates><devices>` +
  `<device name="" package="${pk}"><connects>${Object.entries(map).map(([p, pd]) => `<connect gate="G$1" pin="${esc(p)}" pad="${esc(pd)}"/>`).join("")}</connects>` +
  `<technologies><technology name=""/></technologies></device></devices></deviceset>`);

const LAYERS = [[1, "Top", 4], [16, "Bottom", 1], [17, "Pads", 2], [18, "Vias", 2], [19, "Unrouted", 6], [20, "Dimension", 15], [21, "tPlace", 7],
  [22, "bPlace", 7], [25, "tNames", 7], [26, "bNames", 7], [27, "tValues", 7], [28, "bValues", 7], [29, "tStop", 7], [30, "bStop", 7],
  [39, "tKeepout", 4], [40, "bKeepout", 1], [41, "tRestrict", 4], [42, "bRestrict", 1], [44, "Drills", 7], [45, "Holes", 7], [46, "Milling", 3],
  [47, "Measures", 7], [48, "Document", 7], [49, "Reference", 7], [51, "tDocu", 7], [52, "bDocu", 7], [88, "SimResults", 9], [89, "SimProbes", 9],
  [90, "Modules", 5], [91, "Nets", 2], [92, "Busses", 1], [93, "Pins", 2], [94, "Symbols", 4], [95, "Names", 7], [96, "Values", 7],
  [97, "Info", 7], [98, "Guide", 6]];
const head = (grid, body) => `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE eagle SYSTEM "eagle.dtd">
<eagle version="9.6.2">
<drawing>
<settings>
<setting alwaysvectorfont="no"/>
<setting verticaltext="up"/>
</settings>
${grid}
<layers>
${LAYERS.map(([n, nm, c]) => `<layer number="${n}" name="${nm}" color="${c}" fill="1" visible="${n === 93 ? "no" : "yes"}" active="yes"/>`).join("\n")}
</layers>
${body}
</drawing>
</eagle>
`;
const LIB = "medidor_fp";
const CLASSES = `<classes>
<class number="0" name="default" width="0" drill="0">
</class>
<class number="1" name="120V" width="2" drill="0">
</class>
</classes>`;
const sch = head(`<grid distance="0.1" unitdist="inch" unit="inch" style="lines" multiple="1" display="no" altdistance="0.01" altunitdist="inch" altunit="inch"/>`,
`<schematic xreflabel="%F%N/%S.%C%R" xrefpart="/%S.%C%R">
<libraries>
<library name="${LIB}">
<packages>
${PACKAGES.join("\n")}
</packages>
<symbols>
${Object.values(SYM).map((s) => s.xml).join("\n")}
</symbols>
<devicesets>
${devsetXml.join("\n")}
</devicesets>
</library>
</libraries>
<attributes>
</attributes>
<variantdefs>
</variantdefs>
${CLASSES}
<parts>
${Object.entries(parts).map(([n, [ds, v]]) => `<part name="${n}" library="${LIB}" deviceset="${esc(ds)}" device="" value="${esc(v)}"/>`).join("\n")}
</parts>
<sheets>
<sheet>
<plain>
</plain>
<instances>
${Object.keys(parts).map(instanceXml).join("\n")}
</instances>
<busses>
</busses>
<nets>
${netXml.join("\n")}
</nets>
</sheet>
</sheets>
</schematic>`);
fs.writeFileSync(path.join(__dirname, "..", "MedidorFP.sch"), sch, "utf8");
if (require.main === module) {
  console.log(`OK -> MedidorFP.sch: ${Object.keys(parts).length} piezas, ${Object.keys(nets).length} redes, sin errores de conexion`);
  for (const [n, l] of Object.entries(NETS)) console.log("  " + n.padEnd(9) + l.map((p) => p.join(".")).join(", "));
}
module.exports = { parts, nets, DEVSETS, PACKAGES, head, esc, f, W, LIB, HV, ANALOG, CLASSES };
