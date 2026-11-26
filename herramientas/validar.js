// Compara el esquema (.sch) con la placa (.brd): cada red debe unir exactamente los mismos pads en los dos archivos.
// Ejecutar:  node validar.js
const fs = require("fs"), path = require("path");
const sch = fs.readFileSync(path.join(__dirname, "..", "MedidorFP.sch"), "utf8");
const brd = fs.readFileSync(path.join(__dirname, "..", "MedidorFP.brd"), "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

// pin -> pads de cada deviceset, y deviceset de cada pieza
const conn = {};
for (const m of sch.matchAll(/<deviceset name="([^"]+)"[\s\S]*?<\/deviceset>/g))
  conn[m[1]] = Object.fromEntries([...m[0].matchAll(/<connect ([^>]*)\/>/g)].map((c) => { const a = A(c[1]); return [a.pin, a.pad.split(" ")]; }));
const devOf = Object.fromEntries([...sch.matchAll(/<part ([^>]*)\/>/g)].map((m) => { const a = A(m[1]); return [a.name, a.deviceset]; }));

const fromSch = {};
for (const m of sch.matchAll(/<net name="([^"]+)"[\s\S]*?<\/net>/g)) {
  const s = (fromSch[m[1]] = new Set());
  for (const p of m[0].matchAll(/<pinref ([^>]*)\/>/g)) { const a = A(p[1]); for (const pd of conn[devOf[a.part]][a.pin]) s.add(`${a.part}.${pd}`); }
}
const fromBrd = {};
for (const m of brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g))
  fromBrd[m[1]] = new Set([...m[2].matchAll(/<contactref ([^>]*)\/>/g)].map((c) => { const a = A(c[1]); return `${a.element}.${a.pad}`; }));

const errs = [];
for (const n of new Set([...Object.keys(fromSch), ...Object.keys(fromBrd)])) {
  const a = fromSch[n] || new Set(), b = fromBrd[n] || new Set();
  for (const x of a) if (!b.has(x)) errs.push(`${n}: ${x} esta en el esquema y no en la placa`);
  for (const x of b) if (!a.has(x)) errs.push(`${n}: ${x} esta en la placa y no en el esquema`);
}
const nPads = Object.values(fromSch).reduce((s, v) => s + v.size, 0);
console.log(errs.length ? "DIFERENCIAS:\n  " + errs.join("\n  ") : `OK: esquema y placa iguales (${Object.keys(fromSch).length} redes, ${nPads} pads conectados)`);
if (errs.length) process.exitCode = 1;

// ---- continuidad del COBRE: cada red tiene que quedar en una sola pieza (pistas + pads + puentes JP).
// (la comparacion de arriba solo mira la lista de pads; esta revisa que las pistas de verdad los unan)
{
  const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
  const PK = {};
  for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1]));
  const EL = Object.fromEntries([...brd.matchAll(/<element ([^>]*?)\/?>/g)].map((m) => A(m[1])).map((e) => [e.name, e]));
  const padPos = (el, pd) => { const e = EL[el], p = PK[e.package].find((q) => q.name === pd), [u, v] = ROT([+p.x, +p.y], +(e.rot || "R0").slice(1));
    return { x: +e.x + u, y: +e.y + v, r: p.diameter ? +p.diameter / 2 : +p.drill / 2 + 0.45 }; };
  const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
  const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const distSS = (a, b, c, d) => (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) ? 0 :
    Math.min(distPS(a, c, d), distPS(b, c, d), distPS(c, a, b), distPS(d, a, b));
  const cortadas = [];
  for (const m of brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)) {
    const net = m[1];
    const pads = [...m[2].matchAll(/<contactref ([^>]*)\/>/g)].map((c) => { const a = A(c[1]); return { k: `${a.element}.${a.pad}`, el: a.element, ...padPos(a.element, a.pad) }; });
    const ws = [...m[2].matchAll(/<wire ([^>]*)\/>/g)].map((w) => A(w[1])).filter((w) => w.layer === "16").map((w, i) => ({ k: "w" + i, a: [+w.x1, +w.y1], b: [+w.x2, +w.y2], r: +w.width / 2 }));
    if (pads.length < 2) continue;
    const nodes = [...pads, ...ws], par = Object.fromEntries(nodes.map((n) => [n.k, n.k]));
    const find = (k) => (par[k] === k ? k : (par[k] = find(par[k])));
    const une = (a, b) => { par[find(a)] = find(b); };
    for (const w of ws) { for (const v of ws) if (v !== w && distSS(w.a, w.b, v.a, v.b) < 0.01) une(w.k, v.k);
      for (const p of pads) if (distPS([p.x, p.y], w.a, w.b) <= p.r) une(w.k, p.k); }
    for (const p of pads) for (const q of pads) if (p !== q && p.el === q.el && p.el.startsWith("JP")) une(p.k, q.k); // el alambre
    for (const p of pads) for (const q of pads) if (p !== q && Math.hypot(p.x - q.x, p.y - q.y) < 0.01) une(p.k, q.k); // dos puentes en el mismo agujero
    const grupos = {}; for (const p of pads) (grupos[find(p.k)] = grupos[find(p.k)] || []).push(p.k);
    const g = Object.values(grupos);
    // dos pads GND del mismo ESP32 unidos por dentro del modulo cuentan como unidos solo si el cobre los une: no se asume nada
    if (g.length > 1) cortadas.push(`${net}: el cobre quedo en ${g.length} pedazos -> ${g.map((x) => "[" + x.join(" ") + "]").join(" ")}`);
  }
  console.log(cortadas.length ? "COBRE CORTADO:\n  " + cortadas.join("\n  ") : "OK: el cobre de cada red queda en una sola pieza");
  if (cortadas.length) process.exitCode = 1;
}
