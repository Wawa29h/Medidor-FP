// Engrosa las pistas de MedidorFP.brd todo lo que se pueda SIN moverlas: cada tramo crece hasta su ancho
// objetivo mientras quede a >= 0.4 mm del cobre de otras redes, del borde (1 mm) y de los agujeros de montaje.
// Redes de potencia (GND, 5V, 3V3, 120 V) primero y mas anchas.
// node engrosar.js   (reescribe ../MedidorFP.brd; guarda una copia en ../MedidorFP_antes_de_engrosar.brd)
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "..", "MedidorFP.brd");
let brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const BW = +brd.match(/x2="([0-9.]+)" y2="0" width="0" layer="20"/)[1], BH = +brd.match(/x2="0" y2="([0-9.]+)" width="0" layer="20"/)[1];
const CL = 0.6, EDGE = 1.1, STEP = 0.1;
const POTENCIA = new Set(["GND", "5V", "3V3", "L_IN", "FASE", "NEUTRO"]);
// Placa 4: junto a las entradas analogicas de alta impedancia la separacion minima es CL + 0.4 mm (igual que en el ruteo)
const ANALOG = new Set(["V_SENSE", "I_RAW", "I_SENSE"]);
const HV = new Set(["L_IN", "FASE", "NEUTRO"]); // 120 V: 6 mm hasta la baja tension, 2.5 mm entre fase y neutro
const sep = (n1, n2) => (HV.has(n1) !== HV.has(n2) ? 6.0 : HV.has(n1) ? 2.5 : CL + (ANALOG.has(n1) || ANALOG.has(n2) ? 0.4 : 0));
const OBJ_POT = 2.0, OBJ_SEN = 1.2; // ancho objetivo (mm)

const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1]));
const NET = {};
const segs = [];
for (const s of brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)) {
  for (const c of s[2].matchAll(/<contactref element="([^"]+)" pad="([^"]+)"\/>/g)) NET[c[1] + "." + c[2]] = s[1];
  for (const w of s[2].matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]); if (a.layer === "16") segs.push({ net: s[1], a: [+a.x1, +a.y1], b: [+a.x2, +a.y2], w: +a.width, w0: +a.width }); }
}
const pads = [...brd.matchAll(/<element ([^>]*?)\/?>/g)].map((m) => A(m[1])).flatMap((e) => (PK[e.package] || []).map((p) => {
  const [u, v] = ROT([+p.x, +p.y], +(e.rot || "R0").slice(1));
  const r = (p.diameter ? +p.diameter / 2 : +p.drill / 2 + 0.45) + (p.shape === "square" ? 0.15 : 0);
  return { net: NET[e.name + "." + p.name] || "?" + e.name + p.name, x: +e.x + u, y: +e.y + v, r };
}));
const holes = [...brd.matchAll(/<hole ([^>]*)\/>/g)].map((h) => A(h[1]));

const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
const distSS = (a, b, c, d) => (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) ? 0 :
  Math.min(distPS(a, c, d), distPS(b, c, d), distPS(c, a, b), distPS(d, a, b));
const ok = (s) => {
  const h = s.w / 2;
  for (const q of [s.a, s.b]) if (q[0] - h < EDGE || q[1] - h < EDGE || q[0] + h > BW - EDGE || q[1] + h > BH - EDGE) return false;
  return segs.every((t) => t === s || t.net === s.net || distSS(s.a, s.b, t.a, t.b) - h - t.w / 2 >= sep(s.net, t.net)) &&
    pads.every((p) => p.net === s.net || distPS([p.x, p.y], s.a, s.b) - h - p.r >= sep(s.net, p.net)) &&
    holes.every((o) => distPS([+o.x, +o.y], s.a, s.b) - h - +o.drill / 2 >= CL);
};
const bad0 = segs.filter((s) => !ok(s)).length;
const fijos = new Set(segs.filter((s) => !ok(s))); // tramos que ya vienen justos: se quedan como estan
if (bad0) console.log(`  ${bad0} tramos ya vienen justos: se dejan igual y se engrosa el resto`);

const orden = segs.slice().sort((p, q) => (POTENCIA.has(q.net) - POTENCIA.has(p.net)) ||
  (Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]) - Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1])));
// Como en Fusion, cada pista lleva UN solo ancho de pad a pad: los tramos se agrupan en cadenas (de un pad o union en T
// hasta el siguiente) y la cadena entera crece junta. Solo los tramos cortos (< CORTO mm, junto a pads) pueden quedar
// mas angostos que el resto de su cadena si no caben.
const CORTO = 3;
const key = (p) => p[0].toFixed(3) + "," + p[1].toFixed(3);
const grado = {}, enPad = new Set(pads.map((p) => p.net + "@" + key([p.x, p.y])));
for (const s of segs) for (const p of [s.a, s.b]) { const k = s.net + "@" + key(p); grado[k] = (grado[k] || 0) + 1; }
const corte = (s, p) => { const k = s.net + "@" + key(p); return grado[k] !== 2 || enPad.has(k); };
const cadenas = [], visto = new Set();
for (const s0 of segs) {
  if (visto.has(s0)) continue;
  const cad = [s0], cola = [s0]; visto.add(s0);
  while (cola.length) { const s = cola.pop();
    for (const p of [s.a, s.b]) if (!corte(s, p)) for (const t of segs) if (!visto.has(t) && t.net === s.net && (key(t.a) === key(p) || key(t.b) === key(p))) { visto.add(t); cad.push(t); cola.push(t); } }
  cadenas.push(cad);
}
const largo = (s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
const prueba = (s, w) => { const antes = s.w; s.w = w; const r = ok(s); s.w = antes; return r; };
cadenas.sort((p, q) => (POTENCIA.has(q[0].net) - POTENCIA.has(p[0].net)) || (q.reduce((a, s) => a + largo(s), 0) - p.reduce((a, s) => a + largo(s), 0)));
for (let pasada = 0; pasada < 3; pasada++) for (const cad of cadenas) {
  const libres = cad.filter((s) => !fijos.has(s)), largos = libres.filter((s) => largo(s) >= CORTO);
  if (!libres.length) continue;
  const obj = POTENCIA.has(cad[0].net) ? OBJ_POT : OBJ_SEN, w0 = Math.min(...libres.map((s) => s.w));
  let W = w0;
  for (let w = obj; w > w0 + 1e-9; w = +(w - STEP).toFixed(2)) if (largos.every((s) => prueba(s, w))) { W = w; break; }
  for (const s of largos) s.w = Math.max(s.w, W);
  for (const s of libres.filter((s) => largo(s) < CORTO)) for (let w = W; w > s.w + 1e-9; w = +(w - STEP).toFixed(2)) if (prueba(s, w)) { s.w = w; break; }
}

// escribir los anchos nuevos en el mismo orden en que aparecen las pistas
fs.copyFileSync(file, path.join(__dirname, "..", "MedidorFP_antes_de_engrosar.brd"));
let k = 0;
brd = brd.replace(/<signal name="[^"]+"[^>]*>[\s\S]*?<\/signal>/g, (blk) => blk.replace(/<wire ([^>]*)\/>/g, (all, at) =>
  A(at).layer === "16" ? all.replace(/width="[^"]*"/, `width="${segs[k++].w}"`) : all));
fs.writeFileSync(file, brd, "utf8");

const resumen = (f) => { const l = segs.filter(f), ws = l.map((s) => s.w);
  return `${Math.min(...ws)}-${Math.max(...ws)} mm (promedio ${(ws.reduce((a, b) => a + b, 0) / ws.length).toFixed(2)})`; };
console.log(`OK -> MedidorFP.brd: ${segs.length} tramos, ${segs.filter((s) => s.w > s.w0).length} engrosados`);
console.log(`  potencia (GND, 5V, 3V3, 120 V): ${resumen((s) => POTENCIA.has(s.net))}`);
console.log(`  senales: ${resumen((s) => !POTENCIA.has(s.net))}`);
for (const n of POTENCIA) { const l = segs.filter((s) => s.net === n); if (l.length) console.log(`  ${n.padEnd(9)} angosto ${Math.min(...l.map((s) => s.w))} mm`); }
