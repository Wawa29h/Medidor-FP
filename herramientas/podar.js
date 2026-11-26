// Quita las colas de pista que no llegan a ningun lado: restos del arrancar-y-re-rutear que terminan en el aire (no en un pad).
// Se repite hasta que no queda ninguna, porque al quitar una cola el tramo anterior puede quedar suelto tambien.
// Fusion no deja estas colas; en el planchado se ven como pistas que se cortan de golpe.
// node podar.js   (reescribe ../MedidorFP.brd; correr despues de rutear.js y antes de engrosar.js)
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "..", "MedidorFP.brd");
let brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];

const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1]));
const pads = [...brd.matchAll(/<element ([^>]*?)\/?>/g)].map((m) => A(m[1])).flatMap((e) => (PK[e.package] || []).map((p) => {
  const [u, v] = ROT([+p.x, +p.y], +(e.rot || "R0").slice(1));
  return { x: +e.x + u, y: +e.y + v, r: p.diameter ? +p.diameter / 2 : +p.drill / 2 + 0.45 };
}));
const enPad = (p) => pads.some((q) => Math.hypot(q.x - p[0], q.y - p[1]) < q.r);
const key = (p) => p[0].toFixed(3) + "," + p[1].toFixed(3);

const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
let total = 0;
brd = brd.replace(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g, (blk, net, body) => {
  const ws = [...body.matchAll(/<wire ([^>]*)\/>/g)].map((m) => ({ txt: m[0], a: A(m[1]) }));
  const cobre = ws.filter((w) => w.a.layer === "16").map((w) => ({ ...w, p: [[+w.a.x1, +w.a.y1], [+w.a.x2, +w.a.y2]] }));
  let vivos = cobre.slice();
  for (;;) {
    const g = {};
    for (const w of vivos) for (const p of w.p) g[key(p)] = (g[key(p)] || 0) + 1;
    // una punta esta suelta si no cae en un pad, no la comparte otro tramo y no toca el MEDIO de otro tramo de la red
    // (union en T: el ruteador empieza ramas a mitad de una pista; antes eso se tomaba como cola y se cortaba la red)
    const enMedio = (w, p) => vivos.some((v) => v !== w && distPS(p, v.p[0], v.p[1]) < 0.01);
    const sueltos = vivos.filter((w) => w.p.some((p) => g[key(p)] === 1 && !enPad(p) && !enMedio(w, p)));
    if (!sueltos.length) break;
    vivos = vivos.filter((w) => !sueltos.includes(w));
  }
  const quitar = new Set(cobre.filter((w) => !vivos.includes(w)).map((w) => w.txt));
  if (!quitar.size) return blk;
  total += quitar.size;
  console.log(`  ${net}: ${quitar.size} tramos sueltos quitados`);
  return blk.replace(/<wire [^>]*\/>\n?/g, (t) => (quitar.has(t.trim()) ? "" : t));
});
fs.writeFileSync(file, brd, "utf8");
console.log(`OK -> MedidorFP.brd: ${total} tramos sueltos quitados`);
