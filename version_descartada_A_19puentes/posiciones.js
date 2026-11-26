// Posicion de cada pieza en la placa (mm) [x, y, rotacion]. Origen abajo a la izquierda. Piezas en rejilla de 2.54 mm.
// Placa de 100 x 85 mm, una cara (cobre abajo), 4 agujeros M3 a 3.5 mm de cada borde.
// Esquina de abajo a la izquierda = ZONA DE 120 V: J3 (red), F1 (fusible), J4 (al ZMPT101B), J5 (al ACS712 y al motor).
//   Las pistas de 120 V van dibujadas a mano (HV_TRACKS), de 2 mm, y el ruteador deja 6 mm libres alrededor (HV_SEP).
//   Ranura opcional (SLOT) en la frontera, a 1.5 mm de ancho.
// Izquierda arriba: ACS712 y ZMPT101B con la tira de pines a la derecha y la bornera verde hacia el borde izquierdo
//   (los cables de 120 V suben por el borde izquierdo; ahi no va cobre de baja tension: KEEPOUT).
// Centro: ESP32 con el USB en el borde de abajo. R1, R2, C4, C5 junto a GPIO34/GPIO35 (arriba a la izquierda del ESP32).
// Derecha: 4 LEDs con su resistencia y el pulsador. Arriba: J1 (LCD) y J2 (reles).
const g = (n) => +(n * 2.54).toFixed(3);
module.exports = {
  BW: 100, BH: 85,
  HOLES: [[3.5, 3.5], [96.5, 3.5], [3.5, 81.5], [96.5, 81.5]],
  // ---- 120 V
  J3: [g(3), g(5), 90],       // pad 1 (abajo) = L_IN, pad 2 (arriba) = NEUTRO
  J5: [g(3), g(9.5), 270],    // pad 1 (arriba) = FASE, pad 2 (abajo) = NEUTRO
  J4: [g(3), g(14), 90],      // pad 1 (abajo) = FASE, pad 2 (arriba) = NEUTRO
  F1: [g(11), +(g(13) - 11.25).toFixed(3), 90], // patas a 22.5 mm: pad 2 (arriba) a la altura de J4.1
  // ---- modulos
  U3: [g(12), g(19.5), 90],   // ACS712: pines VCC, OUT, GND de abajo hacia arriba, cuerpo hacia la izquierda
  U2: [g(19), g(26.5), 90],   // ZMPT101B: pines VCC, OUT, GND, GND de abajo hacia arriba
  U1: [g(28), g(11), 0],      // ESP32: filas en x = 58.42 y 83.82, USB abajo
  // ---- divisor y filtros analogicos (junto a GPIO34 = 38.1 y GPIO35 = 35.56)
  R1: [g(16), g(22), 0],
  R2: [g(20), g(20), 270],    // pad 1 (I_SENSE) arriba, pad 2 (GND) abajo
  C5: [g(19), g(16), 90],     // pad 1 (I_SENSE) abajo
  C4: [g(21), g(16), 90],     // pad 1 (V_SENSE) abajo, a la altura de GPIO34
  // ---- desacoples
  C2: [g(14.5), g(18.5), 0],  // 100 nF junto al VCC del ACS712
  C3: [g(17.5), g(20), 0],    // 10 uF junto al VCC del ACS712
  C1: [g(22), g(24.5), 0],    // 100 nF junto al VCC del ZMPT101B
  // ---- conectores de arriba
  J1: [g(25), g(31), 0],
  J2: [g(32), g(31), 0],
  // ---- LEDs (arriba = bobina 1) y pulsador
  R3: [g(35), g(26), 90], D1: [g(37.5), g(26), 270],
  R4: [g(35), g(21), 90], D2: [g(37.5), g(21), 270],
  R5: [g(35), g(16), 90], D3: [g(37.5), g(16), 270],
  R6: [g(35), g(11), 90], D4: [g(37.5), g(11), 270],
  SW1: [g(36), g(5.5), 0],
};
// pistas de 120 V (ancho 2 mm), dibujadas a mano: [red, [[x1, y1], [x2, y2]]]
{
  const P = module.exports, pad = (n, k) => { const [x, y, r] = P[n], d = n === "F1" ? 11.25 : 2.54, s = k === 1 ? -1 : 1;
    return r === 90 ? [x, +(y + s * d).toFixed(3)] : [x, +(y - s * d).toFixed(3)]; };
  const L = pad("J3", 1), N3 = pad("J3", 2), F5 = pad("J5", 1), N5 = pad("J5", 2), F4 = pad("J4", 1), N4 = pad("J4", 2);
  const F11 = pad("F1", 1), F12 = pad("F1", 2);
  const xF = 12.7, xN = 15.24, yN = 18.42, xN2 = 38.1;
  P.HV_W = 2.0;
  P.HV_SEP = 6.0;   // 120 V <-> baja tension
  P.HV_FN = 2.5;    // fase <-> neutro
  P.HV_TRACKS = [
    ["L_IN", [L, F11]],
    ["FASE", [F4, F12]], ["FASE", [F5, [xF, F5[1]]]], ["FASE", [[xF, F5[1]], [xF, F4[1]]]],
    ["NEUTRO", [N3, [xN, N3[1]]]], ["NEUTRO", [[xN, N3[1]], [xN, N5[1]]]], ["NEUTRO", [N5, [xN, N5[1]]]],
    ["NEUTRO", [[xN, yN], [xN2, yN]]], ["NEUTRO", [[xN2, yN], [xN2, N4[1]]]], ["NEUTRO", [[xN2, N4[1]], N4]],
  ];
  // ranura opcional de 1.5 mm en la frontera (se corta con segueta o mototool; si no la haces, los 6 mm siguen ahi)
  P.SLOT_W = 1.5;
  P.SLOT = [[[13, 42.4], [39.6, 42.4]], [[42.2, 8], [42.2, 39.6]]];
  // sin cobre de baja tension: debajo de las borneras verdes de los modulos y por donde suben los cables de 120 V
  P.KEEPOUT = [[0, 40, 15, 79]];
}
