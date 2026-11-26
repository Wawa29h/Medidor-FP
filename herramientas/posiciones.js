// Posicion de cada pieza en la placa (mm) [x, y, rotacion]. Origen abajo a la izquierda. Piezas en rejilla de 2.54 mm.
// Placa de 100 x 100 mm, una cara (cobre abajo), 4 agujeros M3 a 3.5 mm de cada borde.
// Esquina de abajo a la izquierda = ZONA DE 120 V: J3 (red), F1 (fusible), J5 (al motor y al ACS712), J4 (al ZMPT101B).
//   Borneras KF7.62 de 2 tornillos (7.62 mm entre patas, agujero 1.5 mm, cuerpo 15.24 x 12 mm, patas a 2 mm de la cara
//   de atras): la entrada de los cables mira al borde izquierdo.
//   Las pistas de 120 V van dibujadas a mano (HV_TRACKS), de 2 mm, y el ruteador deja 6 mm libres alrededor (HV_SEP).
//   Ranura opcional (SLOT) en la frontera, a 1.5 mm de ancho.
// Izquierda arriba: ACS712 y ZMPT101B BOCA ABAJO con la tira de pines a la derecha y la bornera verde hacia el borde
//   izquierdo (los cables de 120 V suben por el borde izquierdo; ahi no va cobre de baja tension: KEEPOUT).
// Centro: ESP32. R1, R2, C4, C5 junto a GPIO34/GPIO35 (arriba a la izquierda del ESP32).
// Arriba del ESP32: 4 LEDs con su resistencia. Borde derecho: J1 (LCD) y J2 (reles). Abajo a la derecha: pulsador.
// (Toda la parte de baja tension es la misma de la placa de 100 x 85, subida 13.97 mm para que entren las KF7.62.)
const g = (n) => +(n * 2.54).toFixed(3);
module.exports = {
  BW: 100, BH: 100,
  HOLES: [[3.5, 3.5], [96.5, 3.5], [3.5, 96.5], [96.5, 96.5]],
  // ---- 120 V (todas giradas 90: pad 1 abajo, pad 2 arriba)
  J3: [12, 14.6, 90],         // pad 1 = L_IN (fase de la clavija), pad 2 = NEUTRO
  J5: [12, 30.9, 90],         // pad 1 = NEUTRO (al motor), pad 2 = FASE (al ACS712)
  J4: [12, 47.2, 90],         // pad 1 = FASE, pad 2 = NEUTRO (al ZMPT101B)
  F1: [30, 32.14, 90],        // patas a 22.5 mm: pad 1 (abajo) y = 20.89, pad 2 (arriba) y = 43.39 = J4.1
  // ---- modulos (boca abajo)
  U3: [g(12), g(25), 90],     // ACS712: pines GND, OUT, VCC de abajo hacia arriba, cuerpo hacia la izquierda
  U2: [g(19), g(32), 90],     // ZMPT101B: pines GND, GND, OUT, VCC de abajo hacia arriba
  U1: [g(27.5), g(11), 0],    // ESP32 38 pines: filas en x = 58.42 y 81.28, USB en el borde de abajo; GPIO34 en y = 40.64
  // ---- divisor y filtros analogicos (junto a GPIO34 y GPIO35)
  R1: [g(16), g(27.5), 0],
  R2: [g(20), g(25.5), 270],  // pad 1 (I_SENSE) arriba, pad 2 (GND) abajo
  C5: [g(19), g(17), 90],   // pad 1 (I_SENSE) abajo
  C4: [g(21), g(17), 90],   // pad 1 (V_SENSE) abajo, a la altura de GPIO34
  // ---- desacoples
  C2: [g(14.5), g(24), 0],    // 100 nF junto al VCC del ACS712
  C3: [g(17.5), g(25.5), 0],  // 10 uF junto al VCC del ACS712
  C1: [g(22), g(30), 0],      // 100 nF junto al VCC del ZMPT101B
  // ---- conectores en el borde derecho, de frente a la fila derecha del ESP32
  J1: [g(38), g(16.5), 90],     // de abajo hacia arriba: GND, VCC, SDA, SCL
  J2: [g(38), g(11), 90],   // de abajo hacia arriba: VCC, GND, IN1..IN4
  // ---- LEDs arriba del ESP32 (bobina 1 a la izquierda): resistencia abajo, LED arriba
  R3: [g(24), g(30.5), 90], D1: [g(24), g(34.5), 90],
  R4: [g(27), g(30.5), 90], D2: [g(27), g(34.5), 90],
  R5: [g(30), g(30.5), 90], D3: [g(30), g(34.5), 90],
  R6: [g(33), g(30.5), 90], D4: [g(33), g(34.5), 90],
  SW1: [g(35.5), g(4.5), 0],
};
// pistas de 120 V (ancho 2 mm), dibujadas a mano: [red, [[x1, y1], [x2, y2]]]
// Orden de los pines de abajo hacia arriba: L (J3.1), N (J3.2) | N (J5.1), F (J5.2) | F (J4.1), N (J4.2).
// El neutro de J4 da la vuelta por la derecha y pasa entre las dos patas del fusible (debajo del portafusible).
{
  const P = module.exports;
  P.HV_W = 2.0;
  P.HV_SEP = 6.0;   // 120 V <-> baja tension
  P.HV_FN = 2.5;    // fase <-> neutro
  P.HV_TRACKS = [
    ["L_IN", [[12, 10.79], [30, 10.79]]], ["L_IN", [[30, 10.79], [30, 20.89]]],
    ["FASE", [[12, 43.39], [30, 43.39]]], ["FASE", [[12, 34.71], [17, 34.71]]], ["FASE", [[17, 34.71], [17, 43.39]]],
    ["NEUTRO", [[12, 18.41], [20, 18.41]]], ["NEUTRO", [[20, 18.41], [20, 31]]], ["NEUTRO", [[12, 27.09], [20, 27.09]]],
    ["NEUTRO", [[20, 31], [40, 31]]], ["NEUTRO", [[40, 31], [40, 51.01]]], ["NEUTRO", [[40, 51.01], [12, 51.01]]],
  ];
  // ranura opcional de 1.5 mm en la frontera (se corta con segueta o mototool; si no la haces, los 6 mm siguen ahi)
  P.SLOT_W = 1.5;
  P.SLOT = [[[15, 56], [41.5, 56]], [[44.5, 8], [44.5, 53.5]]];
  // sin cobre de baja tension: debajo de las borneras verdes de los modulos y por donde suben los cables de 120 V
  P.KEEPOUT = [[0, 56, 15, 94]];
}
