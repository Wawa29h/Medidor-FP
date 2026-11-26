// Revisa el aislamiento del 120 V en la placa FINAL (despues de podar, engrosar, suavizar y chaflanes):
// - cobre de 120 V (L_IN, FASE, NEUTRO) contra cualquier cobre de baja tension: >= 6 mm
// - fase (L_IN / FASE) contra neutro: >= 2.5 mm
// - pistas de 120 V de 2 mm de ancho como minimo
// Usa el tamano real de cada pad (diametro del .brd; los cuadrados con su esquina).
// node verificar_120v.js [placa.brd]
const fs = require("fs"), path = require("path");
const file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, "..", "MedidorFP.brd");
const brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const HV = new Set(["L_IN", "FASE", "NEUTRO"]), SEP = 6.0, FN = 2.5, WMIN = 2.0;
const fase = (n) => n === "L_IN" || n === "FASE";

const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1]));
const NET = {}, segs = [];
for (const s of brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)) {
  for (const c of s[2].matchAll(/<contactref element="([^"]+)" pad="([^"]+)"\/>/g)) NET[c[1] + "." + c[2]] = s[1];
  for (const w of s[2].matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]); if (a.layer === "16") segs.push({ net: s[1], a: [+a.x1, +a.y1], b: [+a.x2, +a.y2], w: +a.width }); }
}
const pads = [...brd.matchAll(/<element ([^>]*?)\/?>/g)].map((m) => A(m[1])).flatMap((e) => (PK[e.package] || []).map((p) => {
  const [u, v] = ROT([+p.x, +p.y], +(e.rot || "R0").slice(1)), d = p.diameter ? +p.diameter : +p.drill + 0.9;
  return { id: e.name + "." + p.name, net: NET[e.name + "." + p.name] || null, x: +e.x + u, y: +e.y + v, r: p.shape === "square" ? d / 2 * Math.SQRT2 : d / 2 };
}));
const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
const distSS = (a, b, c, d) => (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) ? 0 :
  Math.min(distPS(a, c, d), distPS(b, c, d), distPS(c, a, b), distPS(d, a, b));

// cobre como lista de figuras: tramos (capsulas) y pads (circulos)
const cobre = [...segs.map((s) => ({ net: s.net, k: "s", a: s.a, b: s.b, r: s.w / 2, id: `pista ${s.net} (${s.a.map((v) => v.toFixed(1))})` })),
  ...pads.map((p) => ({ net: p.net, k: "p", a: [p.x, p.y], b: [p.x, p.y], r: p.r, id: `pad ${p.id}` }))];
const gap = (x, y) => distSS(x.a, x.b, y.a, y.b) - x.r - y.r;
let peorLV = { g: Infinity }, peorFN = { g: Infinity };
const errs = [];
for (const x of cobre) if (HV.has(x.net)) for (const y of cobre) {
  if (y.net === x.net) continue;
  const g = gap(x, y);
  if (!HV.has(y.net)) { if (g < peorLV.g) peorLV = { g, x, y }; if (g < SEP - 0.01) errs.push(`${x.id} a ${g.toFixed(2)} mm de ${y.id}`); }
  else if (fase(x.net) !== fase(y.net)) { if (g < peorFN.g) peorFN = { g, x, y }; if (g < FN - 0.01) errs.push(`${x.id} a ${g.toFixed(2)} mm de ${y.id}`); }
}
for (const s of segs) if (HV.has(s.net) && s.w < WMIN - 1e-6) errs.push(`pista de ${s.net} de ${s.w} mm (minimo ${WMIN})`);
console.log(`120 V -> baja tension: minimo ${peorLV.g.toFixed(2)} mm (${peorLV.x.id} / ${peorLV.y.id}); pide ${SEP} mm`);
console.log(`fase -> neutro:        minimo ${peorFN.g.toFixed(2)} mm (${peorFN.x.id} / ${peorFN.y.id}); pide ${FN} mm`);
console.log(`pistas de 120 V: ${segs.filter((s) => HV.has(s.net)).length} tramos, ancho minimo ${Math.min(...segs.filter((s) => HV.has(s.net)).map((s) => s.w))} mm`);
console.log(errs.length ? "FALLA:\n  " + [...new Set(errs)].join("\n  ") : "OK: aislamiento de 120 V cumple");
if (errs.length) process.exitCode = 1;
