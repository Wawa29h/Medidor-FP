// PDF para hacer la placa a mano (planchado / transferencia de toner), escala 1:1 en hoja carta.
// Pagina 1: cobre Bottom en negro, SIN espejar (asi se plancha sobre la cara de cobre), con un puntito blanco
//           en el centro de cada pad para guiar la broca.
// Pagina 2: vista de arriba (lado de las piezas) con el dibujo y el nombre de cada pieza, para soldar.
// Los pads se dibujan del tamano con que se verifico el ruteo (agujero + 0.45 mm de anillo por lado).
// node imprimir_pdf.js [placa.brd]  ->  ../MedidorFP_PARA_IMPRIMIR.pdf
const fs = require("fs"), path = require("path");
const file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, "..", "MedidorFP.brd");
const brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const BW = +brd.match(/x2="([0-9.]+)" y2="0" width="0" layer="20"/)[1], BH = +brd.match(/x2="0" y2="([0-9.]+)" width="0" layer="20"/)[1];

// huellas
const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = {
  pads: [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1])),
  wires: [...m[2].matchAll(/<wire ([^>]*)\/>/g)].map((w) => A(w[1])).filter((w) => w.layer === "21"),
  circles: [...m[2].matchAll(/<circle ([^>]*)\/>/g)].map((c) => A(c[1])).filter((c) => c.layer === "21"),
};
const elems = [...brd.matchAll(/<element ([^>]*?)\/?>([\s\S]*?(?=<element |<\/elements>))/g)].map((m) => {
  const e = A(m[1]); e.r = +(e.rot || "R0").slice(1); e.atts = [...m[2].matchAll(/<attribute ([^>]*)\/>/g)].map((a) => A(a[1])); return e;
});
const PADNET = {};
const tracks = [...brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)].flatMap((s) => {
  for (const c of s[2].matchAll(/<contactref element="([^"]+)" pad="([^"]+)"\/>/g)) PADNET[c[1] + "." + c[2]] = s[1];
  return [...s[2].matchAll(/<wire ([^>]*)\/>/g)].map((w) => ({ ...A(w[1]), net: s[1] }));
});
const holes = [...brd.matchAll(/<hole ([^>]*)\/>/g)].map((h) => A(h[1]));

const { ajustarPads, alargarPuntas } = require("./pads_mano.js");
// ---------------------------------------------------------------- PDF minimo (sin fuentes incrustadas: Helvetica)
const MM = 72 / 25.4, PW = 612, PH = 792; // hoja carta en puntos
const OX = (PW - BW * MM) / 2, OY = 300; // la placa centrada, con lugar abajo para el texto
const n = (v) => (+v).toFixed(3);
const P = (x, y) => [OX + x * MM, OY + y * MM];
function circ(cx, cy, r) { // circulo con 4 curvas de Bezier
  const k = 0.5523 * r;
  return `${n(cx + r)} ${n(cy)} m ${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)} c ${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)} c ` +
    `${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)} c ${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)} c h`;
}
const txt = (s, x, y, size, rot = 0) => {
  const e = String(s).replace(/[\\()]/g, (c) => "\\" + c);
  const a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  return `BT /F1 ${n(size)} Tf ${n(c)} ${n(sn)} ${n(-sn)} ${n(c)} ${n(x)} ${n(y)} Tm (${e}) Tj ET`;
};
const padsAll = elems.flatMap((e) => (PK[e.package]?.pads || []).map((p) => {
  const [u, v] = ROT([+p.x, +p.y], e.r), d = +p.drill;
  return { el: e.name, net: PADNET[e.name + "." + p.name] || "SIN_CONEXION_" + e.name + "." + p.name, x: +e.x + u, y: +e.y + v, d, sq: p.shape === "square" };
}));
ajustarPads(padsAll);
// pistas que terminaban en el borde del pad original: se alargan hasta el centro del pad
// (el tramo extra no es mas ancho que el pad, para que no se salga por los costados hacia otras redes)
for (const x of alargarPuntas(tracks.map((t) => ({ net: t.net, a: [+t.x1, +t.y1], b: [+t.x2, +t.y2], w: +t.width })), padsAll)) {
  const pad = padsAll.find((p) => p.x === x.b[0] && p.y === x.b[1]);
  tracks.push({ x1: x.a[0], y1: x.a[1], x2: x.b[0], y2: x.b[1], width: Math.min(x.w, pad ? 2 * pad.R : x.w), net: x.net });
}
const { engrosarPads } = require("./pads_gruesos.js");
engrosarPads(padsAll, tracks, holes, BW, BH);
const padEnds = (q) => [[q.x - q.L * q.ux, q.y - q.L * q.uy], [q.x + q.L * q.ux, q.y + q.L * q.uy]];
const dibujarPad = (q, modo) => { // modo "f" relleno, "S" contorno
  if (q.sq) { const [x, y] = P(q.x, q.y); return `${n(x - q.R * MM)} ${n(y - q.R * MM)} ${n(2 * q.R * MM)} ${n(2 * q.R * MM)} re ${modo}`; }
  if (!q.L) { const [x, y] = P(q.x, q.y); return `${circ(x, y, q.R * MM)} ${modo}`; }
  const [[x1, y1], [x2, y2]] = padEnds(q).map(([a, b]) => P(a, b));
  return modo === "f" ? `0 0 0 RG ${n(2 * q.R * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`
    : `${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`;
};
const ruler = (y) => [ // regla de 50 mm para comprobar la escala al imprimir
  `0 0 0 RG 0.6 w ${n(OX)} ${n(y)} m ${n(OX + 50 * MM)} ${n(y)} l S`,
  ...Array.from({ length: 11 }, (_, i) => `${n(OX + i * 5 * MM)} ${n(y)} m ${n(OX + i * 5 * MM)} ${n(y + (i % 2 ? 4 : 8))} l S`),
  `0 0 0 rg ${txt("0", OX - 2, y - 11, 8)} ${txt("50 mm  (mida con regla: si no da 5 cm exactos, la escala esta mal)", OX + 44 * MM, y - 11, 8)}`];
const reglasPlaca = () => { // reglas en mm arriba y a la izquierda de la placa (para medir la escala en cualquier lado)
  const o = ["0 0 0 RG 0 0 0 rg 0.4 w"], top = OY + BH * MM;
  for (let x = 0; x <= BW; x += 5) { const X = OX + x * MM, L = x % 10 ? 3 : 6; o.push(`${n(X)} ${n(top + 3)} m ${n(X)} ${n(top + 3 + L)} l S`);
    if (x % 10 === 0) o.push(txt(String(x), X - String(x).length * 1.7, top + 12, 6)); }
  o.push(`${n(OX)} ${n(top + 3)} m ${n(OX + BW * MM)} ${n(top + 3)} l S`, txt(`${BW} mm`, OX + BW * MM + 4, top + 3, 8));
  for (let y = 0; y <= BH; y += 5) { const Y = OY + y * MM, L = y % 10 ? 3 : 6; o.push(`${n(OX - 3)} ${n(Y)} m ${n(OX - 3 - L)} ${n(Y)} l S`);
    if (y % 10 === 0) o.push(txt(String(y), OX - 22, Y - 2, 6)); }
  o.push(`${n(OX - 3)} ${n(OY)} m ${n(OX - 3)} ${n(OY + BH * MM)} l S`, txt(`${BH} mm`, OX - 30, top + 12, 8));
  return o;
};
const outline = () => { const c = [[0, 0], [BW, 0], [BW, BH], [0, BH]].map(([x, y]) => P(x, y));
  return `0.3 w 0 0 0 RG ${c.map(([x, y], i) => `${n(x)} ${n(y)} ${i ? "l" : "m"}`).join(" ")} h S`; };

// ---------------------------------------------------------------- textos en cobre (serigrafia del lado del cobre)
// Cada pieza lleva su nombre escrito EN COBRE, en un hueco libre cerca de ella: el texto queda como islas de cobre
// sueltas, a >= 0.6 mm de cualquier pista o pad, asi no une nada. En el papel va ESPEJADO para que, mirando la placa
// por el lado del cobre, se lea al derecho.
const ETQ = { U1: "ESP32", U2: "ZMPT101B", U3: "ACS712", J1: "LCD", J2: "RELES",
  R1: "R1 10K", R2: "R2 20K", R3: "R3", R4: "R4", R5: "R5", R6: "R6", C1: "C1", C2: "C2", C3: "C3", C4: "C4", C5: "C5", SW1: "SW1",
  D1: "D1", D2: "D2", D3: "D3", D4: "D4" };
// 120 V: nada de cobre suelto (ni letras ni relleno) a menos de 6 mm del cobre de 120 V, ni debajo de las borneras de los modulos
const PLACE = require("./posiciones.js"), HVN = new Set(["L_IN", "FASE", "NEUTRO"]);
const HV_SEP = PLACE.HV_SEP, KEEPOUT = PLACE.KEEPOUT || [], SLOT = PLACE.SLOT || [], SLOT_W = PLACE.SLOT_W || 0;
const CL_T = 1.1, BOLD_W = 0.68, CAP = 0.74;
const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const distPR = ([px, py], [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));
function distSR(a, b, r) { // segmento a-b contra rectangulo
  const inside = (p) => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3];
  if (inside(a) || inside(b)) return 0;
  const C = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
  const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  for (let k = 0; k < 4; k++) { const c = C[k], d = C[(k + 1) % 4];
    if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return 0; }
  return Math.min(distPR(a, r), distPR(b, r), ...C.map((c) => distPS(c, a, b)));
}
const ocupado = [];
const libre = (r) => r[0] > 1.5 && r[1] > 1.5 && r[2] < BW - 1.5 && r[3] < BH - 1.5 &&
  tracks.every((t) => distSR([+t.x1, +t.y1], [+t.x2, +t.y2], r) - +t.width / 2 >= CL_T) &&
  padsAll.every((p) => distPR([p.x, p.y], r) - p.R * (p.sq ? Math.SQRT2 : 1) - p.L >= CL_T) &&
  holes.every((h) => distPR([+h.x, +h.y], r) - +h.drill / 2 >= 1.5) &&
  ocupado.every((o) => !(r[0] < o[2] + 1 && o[0] < r[2] + 1 && r[1] < o[3] + 1 && o[1] < r[3] + 1)) &&
  tracks.every((t) => !HVN.has(t.net) || distSR([+t.x1, +t.y1], [+t.x2, +t.y2], r) - +t.width / 2 >= HV_SEP) &&
  padsAll.every((p) => !HVN.has(p.net) || distPR([p.x, p.y], r) - p.R - p.L >= HV_SEP) &&
  KEEPOUT.every((k) => r[2] < k[0] || r[0] > k[2] || r[3] < k[1] || r[1] > k[3]) &&
  SLOT.every(([a, b]) => distSR(a, b, r) >= SLOT_W / 2 + 1);
const textos = [];
for (const e of elems) {
  const s = ETQ[e.name]; if (!s) continue;
  const mis = padsAll.filter((p) => p.el === e.name);
  const cx = mis.reduce((a, p) => a + p.x, 0) / mis.length, cy = mis.reduce((a, p) => a + p.y, 0) / mis.length;
  let mejor = null;
  for (const size of [2.4, 2.0, 1.6]) {           // tamano de letra (mm); se achica si no hay hueco
    const w = s.length * BOLD_W * size, h = CAP * size;
    for (const vert of [false, true]) {
      const [ww, hh] = vert ? [h, w] : [w, h];
      for (let dy = -14; dy <= 14; dy += 0.5) for (let dx = -20; dx <= 20; dx += 0.5) {
        const d = Math.hypot(dx, dy); if (mejor && d >= mejor.d) continue;
        const r = [cx + dx - ww / 2, cy + dy - hh / 2, cx + dx + ww / 2, cy + dy + hh / 2];
        if (libre(r)) mejor = { d, r, size, vert };
      }
    }
    if (mejor) break;
  }
  if (!mejor) { console.log(`  sin lugar para el texto de ${e.name}`); continue; }
  ocupado.push(mejor.r); textos.push({ s, ...mejor });
}
const textoCobre = (t) => { // espejado en el papel: se lee al derecho mirando el cobre
  const e = t.s.replace(/[\\()]/g, (c) => "\\" + c), sz = t.size * MM;
  if (!t.vert) { const [x, y] = P(t.r[2], t.r[1]); return `BT /F2 ${n(sz)} Tf -1 0 0 1 ${n(x)} ${n(y)} Tm (${e}) Tj ET`; }
  const [x, y] = P(t.r[0], t.r[1]); return `BT /F2 ${n(sz)} Tf 0 1 1 0 ${n(x)} ${n(y)} Tm (${e}) Tj ET`;
};

function paginaCobre(conTexto) {
  const p = [outline(), ...reglasPlaca(), "1 J 1 j 0 0 0 RG"];
  for (const t of tracks) { const [x1, y1] = P(+t.x1, +t.y1), [x2, y2] = P(+t.x2, +t.y2); p.push(`${n(+t.width * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`); }
  p.push("0 0 0 rg");
  for (const q of padsAll) p.push(dibujarPad(q, "f"));
  if (conTexto) p.push(...textos.map(textoCobre));
  p.push("1 1 1 rg");
  for (const q of padsAll) { const [x, y] = P(q.x, q.y); p.push(`${circ(x, y, 0.3 * MM)} f`); } // guia de broca 0.6 mm
  for (const h of holes) { const [x, y] = P(+h.x, +h.y); p.push(`0 0 0 RG 0.5 w ${circ(x, y, (+h.drill / 2) * MM)} S`, `0 0 0 rg ${circ(x, y, 0.3 * MM)} f`); }
  p.push("0 0 0 rg", txt(`MEDIDOR FP - COBRE ${conTexto ? "CON NOMBRES" : "SIN NOMBRES"} - ESCALA 1:1 (tamano real ${BW} x ${BH} mm) - NO espejar`, 40, PH - 50, 12),
    txt("Imprimir en laser al 100% (tamano real, sin ajustar a pagina). Planchar con la tinta contra el cobre.", OX, PH - 68, 9),
    txt(conTexto ? "Los nombres salen al reves en el papel y quedan al derecho en el cobre. No tocan ninguna pista."
      : "Misma placa sin los nombres en cobre (por si las letras no salen bien al planchar).", OX, PH - 81, 9),
    txt("Puntos blancos = centro de cada agujero (guia para la broca). Esquinas = tornillos M3 (broca 3.2 mm).", OX, PH - 94, 9),
    ...ruler(OY - 40));
  return p;
}

// pagina 1: cobre con los nombres de las piezas
const p1 = paginaCobre(true);
const brocas = {}; for (const p of padsAll) brocas[p.d] = (brocas[p.d] || 0) + 1;
const filas = Object.entries(brocas).sort((a, b) => a[0] - b[0]);
p1.push(txt("Brocas:", OX, OY - 75, 10), ...filas.map(([d, c], i) =>
  txt(`${(+d).toFixed(1)} mm  ->  ${c} agujeros`, OX + 60 + (i % 3) * 115, OY - 75 - Math.floor(i / 3) * 14, 10)),
  txt(`3.2 mm  ->  ${holes.length} agujeros de montaje`, OX + 60, OY - 75 - (Math.floor((filas.length - 1) / 3) + 1) * 14, 10));

// serigrafia (lado de las piezas): contornos, nombre y valor de cada pieza y nombre de cada pin de los modulos.
// espejo = true la dibuja al reves para plancharla sobre la cara de arriba (el papel se da vuelta al planchar).
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) if (PK[m[1]])
  PK[m[1]].texts = [...m[2].matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].map((t) => ({ ...A(t[1]), s: t[2] })).filter((t) => t.layer === "21" && !t.s.startsWith(">"));
function serigrafia(espejo) {
  const Q = (x, y) => P(espejo ? BW - x : x, y);
  const T = (s, x, y, size, rot) => { // texto (espejado si hace falta) con su esquina de abajo a la izquierda en (x, y)
    const e = String(s).replace(/[\\()]/g, (c) => "\\" + c), a = (rot * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
    return espejo ? `BT /F1 ${n(size)} Tf ${n(-c)} ${n(sn)} ${n(sn)} ${n(c)} ${n(x)} ${n(y)} Tm (${e}) Tj ET` : txt(s, x, y, size, rot);
  };
  const o = ["0 0 0 RG 0.45 w"];
  for (const e of elems) { const pk = PK[e.package]; if (!pk) continue;
    for (const w of pk.wires) { const a = ROT([+w.x1, +w.y1], e.r), b = ROT([+w.x2, +w.y2], e.r);
      const [x1, y1] = Q(+e.x + a[0], +e.y + a[1]), [x2, y2] = Q(+e.x + b[0], +e.y + b[1]); o.push(`${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`); }
    for (const c of pk.circles) { const a = ROT([+c.x, +c.y], e.r); const [x, y] = Q(+e.x + a[0], +e.y + a[1]); o.push(`${circ(x, y, +c.radius * MM)} S`); } }
  o.push("0 0 0 rg");
  for (const e of elems) { const pk = PK[e.package]; if (!pk) continue;
    for (const t of pk.texts || []) { const a = ROT([+t.x, +t.y], e.r), [x, y] = Q(+e.x + a[0], +e.y + a[1]);
      o.push(T(t.s, x, y, +t.size * MM * 1.25, ((t.rot ? +t.rot.slice(1) : 0) + e.r) % 360)); } }
  for (const e of elems) for (const a of e.atts) {
    const s = (a.name === "NAME" ? e.name : e.value).replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&"), [x, y] = Q(+a.x, +a.y);
    o.push(T(s, x, y, +a.size * MM * 1.15, a.rot === "R90" ? 90 : 0));
  }
  return o;
}

// pagina 2: piezas vistas desde arriba
const p2 = [outline(), ...reglasPlaca(), "1 J 1 j"];
for (const t of tracks) { const [x1, y1] = P(+t.x1, +t.y1), [x2, y2] = P(+t.x2, +t.y2); p2.push(`${HVN.has(t.net) ? "1 0.7 0.7" : "0.75 0.85 1"} RG ${n(+t.width * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`); }
for (const [a, b] of SLOT) { const [x1, y1] = P(a[0], a[1]), [x2, y2] = P(b[0], b[1]); p2.push(`[4 3] 0 d 0.3 0.3 0.3 RG ${n(SLOT_W * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S [] 0 d`); }
p2.push("0.5 0.5 0.5 RG 0.3 w");
for (const p of padsAll) if (!p.L || p.sq) p2.push(dibujarPad(p, "S")); else { // ovalo: contorno = dos lineas paralelas + puntas
  const [[ax, ay], [bx, by]] = padEnds(p), [nx, ny] = [p.uy * p.R, -p.ux * p.R];
  p2.push(...[1, -1].map((s) => { const [x1, y1] = P(ax + s * nx, ay + s * ny), [x2, y2] = P(bx + s * nx, by + s * ny); return `${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`; }),
    ...[[ax, ay], [bx, by]].map(([x, y]) => { const [u, v] = P(x, y); return `${circ(u, v, p.R * MM)} S`; }));
}
p2.push(...serigrafia(false));
p2.push(txt("MEDIDOR FP - PIEZAS (vista desde arriba) - ESCALA 1:1 (" + BW + " x " + BH + " mm)", 40, PH - 50, 12),
  txt("Guia para colocar y soldar. Las pistas (celeste) estan del otro lado. JP = puentes de alambre. Rojo = 120 V.", OX, PH - 68, 9),
  txt("Linea punteada = ranura OPCIONAL de 1.5 mm (segueta o mototool). Sin ranura igual quedan 6 mm.", OX, PH - 80, 9), ...ruler(OY - 40));

// pagina 3: lista de materiales completa
const jps = elems.filter((e) => e.name.startsWith("JP"));
const largoJP = jps.reduce((s, e) => s + parseFloat(e.value.replace(/[^0-9.]/g, "")), 0);
const MAT = [
  ["MÓDULOS (van en tiras hembra, se pueden sacar)", null],
  ["U1", "ESP32 de 38 pines USB-C (ya lo tienes) - filas a 22.86 mm, sacado de tu foto: confirmar en papel", "1", "2 tiras hembra de 19 pines"],
  ["U2", "Módulo ZMPT101B (ya lo tienes) - va BOCA ABAJO, bornera verde hacia el borde izquierdo", "1", "tira hembra de 4 ALTA (más alta que el transformador, ~15 mm) o separadores"],
  ["U3", "Módulo ACS712 (ya tienes el de 30A; mejor el ACS712-05B) - va BOCA ABAJO, bornera hacia la izquierda", "1", "tira hembra de 3 ALTA (más alta que la bornera, ~11 mm); atornillar cables antes de enchufar"],
  ["J1", "Pantalla LCD 16x2 con módulo I2C (ya la tienes) - GND VCC SDA SCL", "1", "tira macho de 4 + 4 cables dupont hembra-hembra"],
  ["J2", "Módulo de 4 relés (OPCIONAL, para la corrección con capacitores) - VCC GND IN1-IN4", "1", "tira macho de 6 + 6 cables dupont"],
  ["120 V EN LA PLACA (zona de abajo a la izquierda)", null],
  ["J3 J4 J5", "Bornera KF7.62 de 2 tornillos (7.62 mm entre patas, 300 V 20 A). J3 red, J4 ZMPT101B, J5 motor y ACS712", "3", "la entrada del cable mira al borde izquierdo; pin 1 marcado con '1'"],
  ["F1", "Portafusible 5x20 mm para placa, con tapa (patas a 22.5 mm: MEDIR el tuyo) + fusible de 1 A 5x20", "1", ""],
  ["--", "Cable 18 AWG para 120 V, clavija con cable, y el motor", "", "ver la hoja de conexiones de 120 V"],
  ["COMPONENTES SUELTOS", null],
  ["R1", "Resistencia 10 kohm 1/4 W (divisor del ACS712, arriba)", "1", ""],
  ["R2", "Resistencia 20 kohm 1/4 W (divisor, abajo; o 2 de 10 kohm en serie parada)", "1", ""],
  ["R3-R6", "Resistencia 220 ohm 1/4 W (LEDs)", "4", ""],
  ["D1-D4", "LED 5 mm (D1-D3 bobinas 1-3, D4 FP >= 0.95)", "4", "pata corta (plano) en el pad cuadrado K"],
  ["SW1", "Pulsador 6x6 mm de 4 patas", "1", "solo se usan 2 patas en diagonal: entra girado de cualquier forma"],
  ["C1 C2", "Capacitor cerámico 100 nF (104)", "2", "C1 junto al ZMPT101B, C2 junto al ACS712"],
  ["C4 C5", "Capacitor cerámico 10 nF (103) - filtros de GPIO34 y GPIO35 (opcionales)", "2", ""],
  ["C3", "Capacitor electrolítico 10 µF 16 V (ojo con la pata -)", "1", "+ en el pad cuadrado"],
  [`JP1-JP${jps.length}`, `Puentes de alambre aislado (por arriba)`, String(jps.length), `~${Math.ceil(largoJP / 10 + jps.length)} cm de cable`],
  ["PARA HACER LA PLACA", null],
  ["--", `Placa virgen de cobre UNA cara, ${BW / 10} x ${BH / 10} cm (medida estándar)`, "1", ""],
  ["--", "Papel para transferencia (couché/glossy) e impresora LÁSER", "1", ""],
  ["--", "Cloruro férrico o persulfato de sodio", "1", ""],
  ["--", "Tornillos M3 + separadores de plástico (esquinas, broca 3.2 mm)", "4", ""],
  ["--", `Brocas: ${filas.map(([d]) => (+d).toFixed(1) + " mm").join(", ")} y 3.2 mm`, "", ""],
  ["--", "Segueta o mototool para la ranura (OPCIONAL)", "", ""],
  ["--", "Tiras de pines: hembra 2x19 (ESP32), hembra ALTA de 4 y de 3 (módulos), macho de 4 y de 6 (J1, J2)", "", "una tira hembra de 40 (da 2 de 19), una de pines largos y una macho de 40 alcanzan"],
];
const p3 = ["0 0 0 rg", txt("MEDIDOR FP - LISTA DE MATERIALES", 40, PH - 50, 15),
  txt(`Placa de ${BW / 10} x ${BH / 10} cm, una cara. Las referencias (U1, R3...) son las que salen en la hoja de piezas.`, 40, PH - 68, 9)];
let yy = PH - 95;
for (const [ref, desc, cant, nota] of MAT) {
  if (desc === null) { yy -= 6; p3.push("0.12 0.32 0.21 rg", txt(ref, 40, yy, 10.5), "0 0 0 rg", `0.6 w 0.12 0.32 0.21 RG 40 ${n(yy - 3)} m ${PW - 40} ${n(yy - 3)} l S`); yy -= 16; continue; }
  p3.push(txt(ref, 40, yy, 9), txt(cant, 92, yy, 9), txt(desc, 112, yy, 9));
  if (nota) { yy -= 11; p3.push("0.35 0.35 0.35 rg", txt(nota, 112, yy, 8), "0 0 0 rg"); }
  yy -= 15;
}
p3.push(txt("Ref.", 40, PH - 82, 8), txt("Cant.", 88, PH - 82, 8), txt("Descripción", 112, PH - 82, 8));

// pagina 4: el mismo cobre sin nombres (alternativa)
const p4 = paginaCobre(false);

// pagina 5: cableado de 120 V y orden de armado
const L5 = [
  ["CABLEADO DE 120 V (cable 18 AWG, todo DESENCHUFADO mientras se arma)", 15],
  ["", 0],
  ["J3 (red):        pin 1 = FASE de la clavija      pin 2 = NEUTRO de la clavija", 10],
  ["F1:              fusible de 1 A 5x20 (la fase pasa por el fusible antes de llegar a J4 y J5)", 10],
  ["J4 (al ZMPT101B): pin 1 = FASE   -> bornera del ZMPT101B, tornillo 1", 10],
  ["                  pin 2 = NEUTRO -> bornera del ZMPT101B, tornillo 2", 10],
  ["J5 (motor y ACS): pin 1 = NEUTRO -> cable negro del MOTOR", 10],
  ["                  pin 2 = FASE   -> bornera del ACS712, tornillo 1 (IP+)", 10],
  ["ACS712 tornillo 2 (IP-) -> cable de velocidad (fase) del MOTOR", 10],
  ["", 0],
  ["Los cables de J4 y J5 suben por el borde IZQUIERDO hasta las borneras verdes de los modulos.", 10],
  ["Ahi la placa no tiene cobre de baja tension. No pases cables de 120 V por encima del ESP32.", 10],
  ["Pin 1 de cada bornera = el marcado con '1' en la serigrafia.", 10],
  ["", 0],
  ["SEPARACIONES DE ESTA PLACA (verificadas por el programa)", 13],
  ["Pistas de 120 V: 2 mm de ancho. Fase-neutro: 4.1 mm minimo. 120 V - baja tension: 6 mm minimo.", 10],
  ["Sin relleno de cobre en la zona de 120 V. Ranura opcional de 1.5 mm en la frontera.", 10],
  ["", 0],
  ["PRUEBAS, EN ESTE ORDEN", 13],
  ["1. Placa vacia: sin continuidad entre 5V, 3V3 y GND, ni entre FASE, NEUTRO y cualquier pin de baja tension.", 10],
  ["2. Solo el ESP32, por USB: medir 5 V (pin 5V) y 3.3 V en los rieles.", 10],
  ["3. Codigo de prueba: encienden los 4 LEDs y la pantalla.", 10],
  ["4. ZMPT101B y ACS712 SIN 120 V: los centros salen alrededor de 1850-2000.", 10],
  ["5. GPIO35 contra GND: ~1.5-1.6 V (el divisor R1/R2 funciona).", 10],
  ["6. Conectar el 120 V con todo desenchufado, revisar bornes y fusible, y recien entonces enchufar.", 10],
  ["7. Calibrar VCAL y poner el ICAL de tu chip.", 10],
];
const p5 = ["0 0 0 rg"];
{ let y = PH - 50; for (const [t, sz] of L5) { if (sz) p5.push(txt(t, 40, y, sz)); y -= sz ? sz + 6 : 8; } }

// hoja SOLA para planchar (como la foto del usuario): cobre con relleno negro alrededor de las pistas, separado
// GAP mm de todo el cobre, nombres de las piezas grabados en el relleno, y la regla bien abajo en la hoja (lejos de la
// placa) para comprobar la escala sin que quede en lo que se plancha.
function paginaPlanchado() {
  const GAP = 1.0, p = ["1 J 1 j"];
  const [bx, by] = P(0, 0);
  p.push("0 0 0 rg", `${n(bx)} ${n(by)} ${n(BW * MM)} ${n(BH * MM)} re f`); // relleno
  // sin relleno a menos de 6 mm del 120 V ni debajo de las borneras de los modulos (una isla de cobre ahi acortaria el aislamiento)
  p.push("1 1 1 RG 1 1 1 rg");
  for (const t of tracks) if (HVN.has(t.net)) { const [x1, y1] = P(+t.x1, +t.y1), [x2, y2] = P(+t.x2, +t.y2); p.push(`${n((+t.width + 2 * HV_SEP) * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`); }
  for (const q of padsAll) if (HVN.has(q.net)) { const [x, y] = P(q.x, q.y); p.push(`${circ(x, y, (q.R + q.L + HV_SEP) * MM)} f`); }
  { const xs = [], ys = []; for (const t of tracks) if (HVN.has(t.net)) { xs.push(+t.x1, +t.x2); ys.push(+t.y1, +t.y2); }
    const [a, b] = P(0, 0), [c, d] = P(Math.max(...xs) + 1 + HV_SEP, Math.max(...ys) + 1 + HV_SEP); p.push(`${n(a)} ${n(b)} ${n(c - a)} ${n(d - b)} re f`); }
  for (const [x1, y1, x2, y2] of KEEPOUT) { const [a, b] = P(Math.max(x1, 0), Math.max(y1, 0)), [c, d] = P(Math.min(x2, BW), Math.min(y2, BH)); p.push(`${n(a)} ${n(b)} ${n(c - a)} ${n(d - b)} re f`); }
  const linea = (t, extra) => { const [x1, y1] = P(+t.x1, +t.y1), [x2, y2] = P(+t.x2, +t.y2); return `${n((+t.width + extra) * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`; };
  const padForma = (q, extra, modo) => { const R = q.R + extra / 2;
    if (q.sq) { const [x, y] = P(q.x, q.y); return `${n(x - R * MM)} ${n(y - R * MM)} ${n(2 * R * MM)} ${n(2 * R * MM)} re f`; }
    const [[x1, y1], [x2, y2]] = padEnds(q).map(([a, b]) => P(a, b));
    return q.L ? `${n(2 * R * MM)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S` : `${circ(x1, y1, R * MM)} f`; };
  // 1) huecos blancos alrededor de todo el cobre
  p.push("1 1 1 RG 1 1 1 rg");
  for (const t of tracks) p.push(linea(t, 2 * GAP));
  for (const q of padsAll) p.push(padForma(q, 2 * GAP));
  // 2) el cobre en negro encima
  p.push("0 0 0 RG 0 0 0 rg");
  for (const t of tracks) p.push(linea(t, 0));
  for (const q of padsAll) p.push(padForma(q, 0));
  // 3) nombres grabados (blancos) en el relleno, espejados para leerse al derecho en el cobre
  p.push("1 1 1 rg", ...textos.map(textoCobre));
  // 4) guia de broca (sin los agujeros de tornillo de las esquinas)
  for (const q of padsAll) { const [x, y] = P(q.x, q.y); p.push(`1 1 1 rg ${circ(x, y, 0.3 * MM)} f`); }
  // regla abajo de todo, lejos de la placa
  const yR = 70, o = ["0 0 0 RG 0 0 0 rg 0.6 w", `${n(OX)} ${n(yR)} m ${n(OX + 100 * MM)} ${n(yR)} l S`];
  for (let i = 0; i <= 100; i += 5) o.push(`${n(OX + i * MM)} ${n(yR)} m ${n(OX + i * MM)} ${n(yR + (i % 10 ? 4 : 8))} l S`);
  for (let i = 0; i <= 100; i += 10) o.push(txt(String(i), OX + i * MM - (i < 10 ? 2 : i < 100 ? 4 : 6), yR - 11, 7));
  o.push(txt(`mm  - MEDIDOR FP - regla de prueba: mide 10 cm con tu regla. Aislamiento del relleno 1.0 mm. Placa = ${BW} x ${BH} mm. Imprimir al 100%, sin ajustar a pagina.`, OX, yR - 25, 8));
  return [...p, ...o];
}
// armar el PDF
function escribirPDF(lista, dest) {
const pages = lista.map((c) => c.join("\n"));
const objs = [];
objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
const F2 = 4 + 2 * pages.length;
objs[F2] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
const kids = [];
pages.forEach((c, i) => {
  const pg = 4 + i * 2, ct = pg + 1; kids.push(`${pg} 0 R`);
  objs[pg] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 3 0 R /F2 ${F2} 0 R >> >> /Contents ${ct} 0 R >>`;
  objs[ct] = `<< /Length ${Buffer.byteLength(c, "latin1")} >>\nstream\n${c}\nendstream`;
});
objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`;
let out = "%PDF-1.4\n";
const xref = [];
for (let i = 1; i < objs.length; i++) { xref[i] = Buffer.byteLength(out, "latin1"); out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
const xs = Buffer.byteLength(out, "latin1");
out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + xref.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") +
  `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xs}\n%%EOF\n`;
fs.writeFileSync(dest, out, "latin1");
}
const dest = path.join(__dirname, "..", "MedidorFP_PARA_IMPRIMIR.pdf");
escribirPDF([p1, p2, p3, p5, p4], dest);
escribirPDF([paginaPlanchado()], path.join(__dirname, "..", "MedidorFP_PLANCHADO.pdf"));
const g = {}; // resumen de tamanos de pad por tipo de pieza
for (const p of padsAll) { const k = p.el.replace(/[0-9]+$/, "") + " broca " + p.d; (g[k] = g[k] || []).push([2 * p.R, 2 * (p.R + p.L)]); }
for (const [k, v] of Object.entries(g)) console.log(`  ${k.padEnd(14)} pad ${Math.min(...v.map((x) => x[0])).toFixed(2)}-${Math.max(...v.map((x) => x[0])).toFixed(2)} mm, largo hasta ${Math.max(...v.map((x) => x[1])).toFixed(2)} mm`);
console.log(`OK ${dest}: ${tracks.length} pistas, ${padsAll.length} pads, brocas ${JSON.stringify(brocas)}`);

// ---------------------------------------------------------------- revision del cobre IMPRESO (pads ya engrosados y letras)
{
  const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const dSS = (a, b, c, d) => (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) ? 0 : Math.min(distPS(a, c, d), distPS(b, c, d), distPS(c, a, b), distPS(d, a, b));
  const cu = [...tracks.map((t) => ({ net: t.net, a: [+t.x1, +t.y1], b: [+t.x2, +t.y2], r: +t.width / 2, id: "pista " + t.net })),
    ...padsAll.map((q) => { const [a, b] = padEnds(q); return { net: q.net, a, b, r: q.R, sq: q.sq ? [q.x - q.R, q.y - q.R, q.x + q.R, q.y + q.R] : null, id: "pad " + q.el }; })];
  const fase = (x) => x === "L_IN" || x === "FASE";
  let lv = [Infinity], fn = [Infinity], ff = [Infinity], gen = [Infinity];
  for (let i = 0; i < cu.length; i++) for (let j = i + 1; j < cu.length; j++) { const x = cu[i], y = cu[j]; if (x.net === y.net) continue;
    const g = x.sq && y.sq ? Math.hypot(Math.max(x.sq[0] - y.sq[2], 0, y.sq[0] - x.sq[2]), Math.max(x.sq[1] - y.sq[3], 0, y.sq[1] - x.sq[3])) : x.sq ? distSR(y.a, y.b, x.sq) - y.r : y.sq ? distSR(x.a, x.b, y.sq) - x.r : dSS(x.a, x.b, y.a, y.b) - x.r - y.r, hx = HVN.has(x.net), hy = HVN.has(y.net), o = [g, x.id + " / " + y.id + " cerca de (" + x.a.map((v) => v.toFixed(0)) + ")"];
    if (hx !== hy) { if (g < lv[0]) lv = o; } else if (hx) { if (fase(x.net) !== fase(y.net)) { if (g < fn[0]) fn = o; } else if (g < ff[0]) ff = o; } else if (g < gen[0]) gen = o; }
  for (const t of textos) for (const x of cu) if (HVN.has(x.net)) { const g = distSR(x.a, x.b, t.r) - x.r; if (g < lv[0]) lv = [g, x.id + " / letra " + t.s]; }
  const f2 = (o) => o[0].toFixed(2) + " mm (" + o[1] + ")";
  console.log("COBRE IMPRESO  120 V - baja tension: " + f2(lv) + "\n               fase - neutro:        " + f2(fn) + "\n               antes - despues del fusible: " + f2(ff) + "\n               entre pistas de baja tension: " + f2(gen));
  if (lv[0] < 6 - 0.02 || fn[0] < 2.5 - 0.02 || ff[0] < 2.5 - 0.02 || gen[0] < 0.6 - 0.02) { console.log("FALLA: el cobre impreso no cumple"); process.exitCode = 1; } else console.log("OK: el cobre impreso cumple");
}
