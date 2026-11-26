// Corta a 45 grados las esquinas de 90 grados de las pistas (como en Fusion): donde dos tramos de la misma red se unen
// en angulo recto (y nada mas llega a ese punto), se acortan los dos y se agrega un tramo diagonal.
// El corte empieza en 1.5 mm y se achica hasta que el tramo nuevo quede a >= CL mm del cobre de otras redes
// (CL + 0.4 mm junto a las entradas analogicas), igual que el ruteo y engrosar.js. Si ni con 0.3 mm cabe, la esquina se deja.
// node chaflanes.js   (reescribe ../MedidorFP.brd; guarda una copia en ../MedidorFP_antes_de_chaflanes.brd)
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "..", "MedidorFP.brd");
let brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const CL = 0.6, ANALOG = new Set(["V_SENSE", "I_RAW", "I_SENSE"]);
const HV = new Set(["L_IN", "FASE", "NEUTRO"]); // 120 V: 6 mm hasta la baja tension, 2.5 mm entre fase y neutro
const sep = (n1, n2) => (HV.has(n1) !== HV.has(n2) ? 6.0 : HV.has(n1) ? 2.5 : CL + (ANALOG.has(n1) || ANALOG.has(n2) ? 0.4 : 0));
const C_MAX = 1.5, C_MIN = 0.3;

const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1]));
const NET = {}, segs = [];
for (const s of brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)) {
  for (const c of s[2].matchAll(/<contactref element="([^"]+)" pad="([^"]+)"\/>/g)) NET[c[1] + "." + c[2]] = s[1];
  for (const w of s[2].matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]); if (a.layer === "16") segs.push({ net: s[1], a: [+a.x1, +a.y1], b: [+a.x2, +a.y2], w: +a.width }); }
}
const pads = [...brd.matchAll(/<element ([^>]*?)\/?>/g)].map((m) => A(m[1])).flatMap((e) => (PK[e.package] || []).map((p) => {
  const [u, v] = ROT([+p.x, +p.y], +(e.rot || "R0").slice(1));
  return { net: NET[e.name + "." + p.name] || "?" + e.name + p.name, x: +e.x + u, y: +e.y + v, r: (p.diameter ? +p.diameter / 2 : +p.drill / 2 + 0.45) + (p.shape === "square" ? 0.15 : 0) };
}));
const holes = [...brd.matchAll(/<hole ([^>]*)\/>/g)].map((h) => A(h[1]));

const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
const distSS = (a, b, c, d) => (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) ? 0 :
  Math.min(distPS(a, c, d), distPS(b, c, d), distPS(c, a, b), distPS(d, a, b));
const libre = (s) => segs.every((t) => t === s || t.net === s.net || distSS(s.a, s.b, t.a, t.b) - s.w / 2 - t.w / 2 >= sep(s.net, t.net)) &&
  pads.every((p) => p.net === s.net || distPS([p.x, p.y], s.a, s.b) - s.w / 2 - p.r >= sep(s.net, p.net)) &&
  holes.every((o) => distPS([+o.x, +o.y], s.a, s.b) - s.w / 2 - +o.drill / 2 >= CL);

const key = (p) => p[0].toFixed(3) + "," + p[1].toFixed(3);
const len = (s) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
let hechas = 0, dejadas = 0;
for (let vuelta = 0; vuelta < 3; vuelta++) {
  const ends = new Map();
  segs.forEach((s) => { for (const e of ["a", "b"]) { const k = s.net + "|" + key(s[e]); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([s, e]); } });
  let cambio = false;
  for (const [k, lst] of ends) {
    if (lst.length !== 2) continue;                                   // solo esquinas simples (no T ni puntas sueltas)
    const [[s1, e1], [s2, e2]] = lst; if (s1 === s2) continue;
    const P = s1[e1];
    if (pads.some((p) => Math.hypot(p.x - P[0], p.y - P[1]) < 0.05)) continue;   // la esquina esta sobre un pad
    const o1 = s1[e1 === "a" ? "b" : "a"], o2 = s2[e2 === "a" ? "b" : "a"];
    const L1 = Math.hypot(o1[0] - P[0], o1[1] - P[1]), L2 = Math.hypot(o2[0] - P[0], o2[1] - P[1]);
    if (L1 < 0.2 || L2 < 0.2) continue;
    const u1 = [(o1[0] - P[0]) / L1, (o1[1] - P[1]) / L1], u2 = [(o2[0] - P[0]) / L2, (o2[1] - P[1]) / L2];
    if (Math.abs(u1[0] * u2[0] + u1[1] * u2[1]) > 0.05) continue;     // no es de 90 grados
    let ok = false;
    for (let c = Math.min(C_MAX, L1 * 0.45, L2 * 0.45); c >= C_MIN - 1e-9; c -= 0.1) {
      const a = [+(P[0] + u1[0] * c).toFixed(3), +(P[1] + u1[1] * c).toFixed(3)], b = [+(P[0] + u2[0] * c).toFixed(3), +(P[1] + u2[1] * c).toFixed(3)];
      const nuevo = { net: s1.net, a, b, w: Math.min(s1.w, s2.w) };
      if (!libre(nuevo)) continue;
      s1[e1] = a; s2[e2] = b; segs.push(nuevo); ok = true; cambio = true; hechas++; break;
    }
    if (!ok && vuelta === 2) dejadas++;
  }
  if (!cambio) break;
}

// 2) chaflanes chicos: el ruteador gira con un solo paso diagonal de grilla (~0.5 mm), que impreso parece una esquina recta.
// Tramo recto - diagonal corta - tramo perpendicular: se agranda la diagonal hasta C_MAX si queda libre.
let agrandadas = 0;
for (let vuelta = 0; vuelta < 3; vuelta++) {
  const ends = new Map();
  segs.forEach((s) => { for (const e of ["a", "b"]) { const k = s.net + "|" + key(s[e]); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([s, e]); } });
  const vecino = (s, e) => { const l = ends.get(s.net + "|" + key(s[e])); return l && l.length === 2 ? l.find(([t]) => t !== s) : null; };
  const enPad = (p) => pads.some((q) => Math.hypot(q.x - p[0], q.y - p[1]) < 0.05);
  let cambio = false;
  for (const d of segs.slice()) {
    const Ld = len(d); if (Ld < 1e-6 || Ld > 1.6) continue;
    const ux = (d.b[0] - d.a[0]) / Ld, uy = (d.b[1] - d.a[1]) / Ld;
    if (Math.abs(Math.abs(ux) - Math.SQRT1_2) > 0.02) continue;          // solo diagonales de 45
    const na = vecino(d, "a"), nb = vecino(d, "b"); if (!na || !nb || enPad(d.a) || enPad(d.b)) continue;
    const [s1, e1] = na, [s2, e2] = nb;
    const o1 = s1[e1 === "a" ? "b" : "a"], o2 = s2[e2 === "a" ? "b" : "a"];
    const L1 = Math.hypot(o1[0] - d.a[0], o1[1] - d.a[1]), L2 = Math.hypot(o2[0] - d.b[0], o2[1] - d.b[1]);
    if (L1 < 0.3 || L2 < 0.3) continue;
    const u1 = [(d.a[0] - o1[0]) / L1, (d.a[1] - o1[1]) / L1], u2 = [(d.b[0] - o2[0]) / L2, (d.b[1] - o2[1]) / L2]; // hacia la esquina
    if (Math.abs(u1[0] * u2[0] + u1[1] * u2[1]) > 0.05) continue;     // los dos tramos rectos deben ser perpendiculares
    // esquina virtual P: donde se cruzarian los dos tramos rectos
    const den = u1[0] * u2[1] - u1[1] * u2[0]; if (Math.abs(den) < 1e-6) continue;
    const t = ((o2[0] - o1[0]) * u2[1] - (o2[1] - o1[1]) * u2[0]) / den;
    const P = [o1[0] + u1[0] * t, o1[1] + u1[1] * t];
    const c0 = Math.hypot(P[0] - d.a[0], P[1] - d.a[1]);
    const r1 = Math.hypot(P[0] - o1[0], P[1] - o1[1]), r2 = Math.hypot(P[0] - o2[0], P[1] - o2[1]);
    const cMax = Math.min(C_MAX, r1 * 0.45, r2 * 0.45);
    const viejo = [d.a, d.b, s1[e1], s2[e2]];
    for (let c = cMax; c > c0 + 0.15; c -= 0.1) {
      const a = [+(P[0] - u1[0] * c).toFixed(3), +(P[1] - u1[1] * c).toFixed(3)], b = [+(P[0] - u2[0] * c).toFixed(3), +(P[1] - u2[1] * c).toFixed(3)];
      d.a = a; d.b = b; s1[e1] = a; s2[e2] = b;
      if (libre(d)) { agrandadas++; cambio = true; break; }
      [d.a, d.b, s1[e1], s2[e2]] = viejo;
    }
  }
  if (!cambio) break;
}
console.log(`  ${agrandadas} chaflanes chicos agrandados (hasta ${C_MAX} mm)`);

// escribir: cada senal con sus tramos nuevos (se reemplazan todos sus wires de la capa 16)
fs.copyFileSync(file, path.join(__dirname, "..", "MedidorFP_antes_de_chaflanes.brd"));
brd = brd.replace(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g, (blk, name, body) => { const cab = blk.match(/^<signal[^>]*>/)[0];
  const resto = body.replace(/<wire ([^>]*)\/>\n?/g, (all, at) => (A(at).layer === "16" ? "" : all));
  const ws = segs.filter((s) => s.net === name && len(s) > 1e-6)
    .map((s) => `<wire x1="${s.a[0]}" y1="${s.a[1]}" x2="${s.b[0]}" y2="${s.b[1]}" width="${s.w}" layer="16"/>`).join("\n");
  return `${cab}${resto.replace(/\s*$/, "")}\n${ws}\n</signal>`;
});
fs.writeFileSync(file, brd, "utf8");
const quedan = (() => { const ends = new Map(); let n = 0;
  segs.forEach((s) => { for (const e of ["a", "b"]) { const k = s.net + "|" + key(s[e]); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([s, e]); } });
  for (const lst of ends.values()) if (lst.length === 2) { const [[s1, e1], [s2, e2]] = lst, P = s1[e1], o1 = s1[e1 === "a" ? "b" : "a"], o2 = s2[e2 === "a" ? "b" : "a"];
    const L1 = Math.hypot(o1[0] - P[0], o1[1] - P[1]), L2 = Math.hypot(o2[0] - P[0], o2[1] - P[1]);
    if (L1 > 0 && L2 > 0 && Math.abs(((o1[0] - P[0]) * (o2[0] - P[0]) + (o1[1] - P[1]) * (o2[1] - P[1])) / L1 / L2) < 0.05 && !pads.some((p) => Math.hypot(p.x - P[0], p.y - P[1]) < 0.05)) n++; }
  return n; })();
console.log(`OK -> MedidorFP.brd: ${hechas} esquinas de 90 grados cortadas a 45; quedan ${quedan} sin cortar (sin lugar para el corte)`);
