// Saca de la placa final (MedidorFP.brd) todo lo que necesita la vista 3D (pistas, pads, piezas, serigrafia,
// agujeros y ranura) y lo mete en plantilla_3d.html -> ../MedidorFP_3D.html (un solo archivo, se abre en el navegador).
// node vista_3d.js
const fs = require("fs"), path = require("path");
const brd = fs.readFileSync(path.join(__dirname, "..", "MedidorFP.brd"), "utf8");
const PLACE = require("./posiciones.js");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const r3 = (v) => +(+v).toFixed(3);
const BW = +brd.match(/x2="([0-9.]+)" y2="0" width="0" layer="20"/)[1], BH = +brd.match(/x2="0" y2="([0-9.]+)" width="0" layer="20"/)[1];

const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = {
  pads: [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1])),
  wires: [...m[2].matchAll(/<wire ([^>]*)\/>/g)].map((w) => A(w[1])).filter((w) => w.layer === "21"),
  circles: [...m[2].matchAll(/<circle ([^>]*)\/>/g)].map((c) => A(c[1])).filter((c) => c.layer === "21"),
};
const NET = {}, tracks = [];
for (const s of brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)) {
  for (const c of s[2].matchAll(/<contactref element="([^"]+)" pad="([^"]+)"\/>/g)) NET[c[1] + "." + c[2]] = s[1];
  for (const w of s[2].matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]); if (a.layer === "16") tracks.push([s[1], r3(a.x1), r3(a.y1), r3(a.x2), r3(a.y2), +a.width]); }
}
const els = [], pads = [], silk = [], circ = [];
for (const m of brd.matchAll(/<element ([^>]*?)\/?>/g)) {
  const e = A(m[1]), r = +(e.rot || "R0").slice(1), pk = PK[e.package]; if (!pk) continue;
  const T = (x, y) => { const [u, v] = ROT([+x, +y], r); return [r3(+e.x + u), r3(+e.y + v)]; };
  els.push({ n: e.name, p: e.package, v: e.value, x: +e.x, y: +e.y, r });
  for (const p of pk.pads) { const [x, y] = T(p.x, p.y);
    pads.push({ e: e.name, p: p.name, x, y, d: +p.drill, D: p.diameter ? +p.diameter : +p.drill + 0.9, sq: p.shape === "square" ? 1 : 0, n: NET[e.name + "." + p.name] || "" }); }
  for (const w of pk.wires) silk.push([e.name, ...T(w.x1, w.y1), ...T(w.x2, w.y2)]);
  for (const c of pk.circles) circ.push([e.name, ...T(c.x, c.y), +c.radius]);
}
const holes = [...brd.matchAll(/<hole ([^>]*)\/>/g)].map((h) => { const a = A(h[1]); return [+a.x, +a.y, +a.drill]; });

// ---- nombre de cada pin (del esquema: pin del simbolo -> pad de la huella). El ESP32 lleva los 30 nombres de su serigrafia.
const sch = fs.readFileSync(path.join(__dirname, "..", "MedidorFP.sch"), "utf8");
const CON = {};
for (const m of sch.matchAll(/<deviceset name="([^"]+)"[\s\S]*?<\/deviceset>/g)) {
  CON[m[1]] = {}; for (const c of m[0].matchAll(/<connect ([^>]*)\/>/g)) { const a = A(c[1]); for (const pd of a.pad.split(" ")) CON[m[1]][pd] = a.pin; }
}
const DEV = Object.fromEntries([...sch.matchAll(/<part ([^>]*)\/>/g)].map((m) => { const a = A(m[1]); return [a.name, a.deviceset]; }));
const ESP = ["3V3", "EN", "VP/36", "VN/39", "GPIO34", "GPIO35", "GPIO32", "GPIO33", "GPIO25", "GPIO26", "GPIO27", "GPIO14", "GPIO12", "GND", "GPIO13", "SD2", "SD3", "CMD", "5V",
  "GND", "GPIO23", "GPIO22", "TX", "RX", "GPIO21", "GND", "GPIO19", "GPIO18", "GPIO5", "GPIO17", "GPIO16", "GPIO4", "GPIO0", "GPIO2", "GPIO15", "SD1", "SD0", "CLK"];
const BORN = { J3: { 1: "FASE in", 2: "NEUTRO in" }, J4: { 1: "FASE", 2: "NEUTRO" }, J5: { 1: "NEUTRO", 2: "FASE" } };
for (const p of pads) {
  let pin = p.e === "U1" ? ESP[+p.p - 1] : BORN[p.e] ? BORN[p.e][p.p] : p.e.startsWith("JP") ? "punta " + p.p : (CON[DEV[p.e]] || {})[p.p] || p.p;
  if (/^R\d|^C\d$|^C[45]|^F1/.test(p.e) && /^\d$/.test(pin)) pin = "pata " + pin;
  if (p.e.startsWith("D")) pin = pin === "A" ? "A (+)" : "K (−)";
  if (p.e === "C3") pin = pin === "+" ? "+" : "−";
  p.pin = pin;
}

// ---- cercanias entre redes: donde un puente de estano o cobre sin atacar puede hacer un corto
const cu = [...tracks.map(([n, x1, y1, x2, y2, w]) => ({ n, a: [x1, y1], b: [x2, y2], r: w / 2 })),
  ...pads.filter((p) => p.n).map((p) => ({ n: p.n, a: [p.x, p.y], b: [p.x, p.y], r: p.D / 2, pad: p }))];
const dPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return [Math.hypot(px - ax - t * dx, py - ay - t * dy), [ax + t * dx, ay + t * dy]]; };
const near = {};
for (let i = 0; i < cu.length; i++) for (let j = i + 1; j < cu.length; j++) {
  const A1 = cu[i], B1 = cu[j]; if (A1.n === B1.n) continue;
  let best = [Infinity, null];
  for (const [p, s] of [[A1.a, B1], [A1.b, B1], [B1.a, A1], [B1.b, A1]]) { const [d, q] = dPS(p, s.a, s.b); if (d < best[0]) best = [d, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]]; }
  const gap = best[0] - A1.r - B1.r; if (gap > 1.3) continue;
  const k = [A1.n, B1.n].sort().join("|");
  if (!near[k] || gap < near[k].g) near[k] = { a: [A1.n, B1.n].sort()[0], b: [A1.n, B1.n].sort()[1], g: +gap.toFixed(2), x: +best[1][0].toFixed(1), y: +best[1][1].toFixed(1) };
}
const NEAR = Object.values(near).sort((p, q) => p.g - q.g);
const DATA = { BW, BH, tracks, pads, els, silk, circ, holes, near: NEAR, slot: PLACE.SLOT || [], slotW: PLACE.SLOT_W || 0 };
const tpl = fs.readFileSync(path.join(__dirname, "plantilla_3d.html"), "utf8");
if (!tpl.includes("__DATA__")) throw new Error("la plantilla no tiene __DATA__");
const out = path.join(__dirname, "..", "MedidorFP_3D.html");
const bloque = fs.readFileSync(path.join(__dirname, "pines_cortos.js"), "utf8");
if (!tpl.includes("/*PINES_CORTOS*/")) throw new Error("la plantilla no tiene /*PINES_CORTOS*/");
fs.writeFileSync(out, tpl.replace("__DATA__", () => JSON.stringify(DATA)).replace("/*PINES_CORTOS*/", () => bloque), "utf8");
console.log(`OK -> ${path.basename(out)}: ${els.length} piezas, ${pads.length} pads, ${tracks.length} pistas (${(fs.statSync(out).size / 1024).toFixed(0)} KB)`);
