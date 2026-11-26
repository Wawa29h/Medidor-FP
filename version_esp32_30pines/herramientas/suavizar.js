// Endereza las pistas: el ruteador camina en una grilla de 0.5 mm y deja zig-zags chicos (los centros de los pads no caen
// en la grilla). Cada cadena de tramos entre dos pads o uniones se reemplaza por la menor cantidad de rectas posible
// ("hilo tirante"): desde un punto se busca el mas lejano al que se llega en linea recta sin acercarse a menos de
// CL mm del cobre de otras redes (CL + 0.4 mm junto a las entradas analogicas), del borde y de los agujeros de montaje.
// Los extremos (pads, puentes, uniones en T) no se mueven, asi que las conexiones quedan iguales.
// node suavizar.js   (reescribe ../MedidorFP.brd; guarda una copia en ../MedidorFP_antes_de_suavizar.brd)
const fs = require("fs"), path = require("path");
const file = path.join(__dirname, "..", "MedidorFP.brd");
let brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const BW = +brd.match(/x2="([0-9.]+)" y2="0" width="0" layer="20"/)[1], BH = +brd.match(/x2="0" y2="([0-9.]+)" width="0" layer="20"/)[1];
const CL = 0.6, EDGE = 1.1, ANALOG = new Set(["V_SENSE", "I_RAW", "I_SENSE"]);
const HV = new Set(["L_IN", "FASE", "NEUTRO"]); // 120 V: 6 mm hasta la baja tension, 2.5 mm entre fase y neutro
const sep = (n1, n2) => (HV.has(n1) !== HV.has(n2) ? 6.0 : HV.has(n1) ? 2.5 : CL + (ANALOG.has(n1) || ANALOG.has(n2) ? 0.4 : 0));

const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = [...m[2].matchAll(/<pad ([^>]*)\/>/g)].map((d) => A(d[1]));
const NET = {};
let segs = [];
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
// la recta a-b de ancho w no toca cobre ajeno; "fuera" = tramos que se van a reemplazar
function libre(net, a, b, w, fuera) {
  const h = w / 2;
  for (const q of [a, b]) if (q[0] - h < EDGE || q[1] - h < EDGE || q[0] + h > BW - EDGE || q[1] + h > BH - EDGE) return false;
  return segs.every((t) => fuera.has(t) || t.net === net || distSS(a, b, t.a, t.b) - h - t.w / 2 >= sep(net, t.net)) &&
    pads.every((p) => p.net === net || distPS([p.x, p.y], a, b) - h - p.r >= sep(net, p.net)) &&
    holes.every((o) => distPS([+o.x, +o.y], a, b) - h - +o.drill / 2 >= CL);
}

// Solo angulos de Fusion: de P a Q en una recta (horizontal, vertical o a 45) o en dos tramos (uno recto y uno a 45, en los
// dos ordenes posibles). Devuelve las listas de puntos candidatas.
const r3 = (v) => +v.toFixed(3);
function caminos(P, Q) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], ax = Math.abs(dx), ay = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
  if (ax < 1e-3 || ay < 1e-3 || Math.abs(ax - ay) < 1e-3) return [[P, Q]];
  if (ax > ay) return [[P, [r3(P[0] + sx * ay), Q[1]], Q], [P, [r3(Q[0] - sx * ay), P[1]], Q]];
  return [[P, [Q[0], r3(P[1] + sy * ax)], Q], [P, [P[0], r3(Q[1] - sy * ax)], Q]];
}
const key = (p) => p[0].toFixed(3) + "," + p[1].toFixed(3);
const largo = (l) => l.reduce((s, x) => s + Math.hypot(x.b[0] - x.a[0], x.b[1] - x.a[1]), 0);
const antes = { tramos: segs.length, largo: largo(segs) };
for (const net of [...new Set(segs.map((s) => s.net))].filter((n) => !HV.has(n))) { // el 120 V queda como se dibujo
  const mine = segs.filter((s) => s.net === net), ends = new Map();
  mine.forEach((s) => { for (const e of ["a", "b"]) { const k = key(s[e]); if (!ends.has(k)) ends.set(k, []); ends.get(k).push(s); } });
  // un nodo es fijo si esta sobre un pad de la red o no tiene exactamente 2 tramos
  const fijo = (p) => ends.get(key(p)).length !== 2 || pads.some((q) => q.net === net && Math.hypot(q.x - p[0], q.y - p[1]) < q.r);
  const usado = new Set();
  for (const s0 of mine) {
    if (usado.has(s0)) continue;
    usado.add(s0);
    // camina desde s0 hacia los dos lados hasta un nodo fijo: devuelve los puntos y tramos en orden
    const caminar = (desde, s) => { const ps = [], ts = []; let p = desde, cur = s;
      for (;;) { if (fijo(p)) break; const sig = ends.get(key(p)).find((t) => t !== cur); if (!sig || usado.has(sig)) break;
        usado.add(sig); ts.push(sig); p = key(sig.a) === key(p) ? sig.b : sig.a; ps.push(p); cur = sig; }
      return { ps, ts }; };
    const haciaB = caminar(s0.b, s0), haciaA = caminar(s0.a, s0);
    const pts = [...haciaA.ps.reverse(), s0.a, s0.b, ...haciaB.ps];
    const cad = [...haciaA.ts.reverse(), s0, ...haciaB.ts];
    const oct = (t) => { const dx = Math.abs(t.b[0] - t.a[0]), dy = Math.abs(t.b[1] - t.a[1]); return dx < 1e-3 || dy < 1e-3 || Math.abs(dx - dy) < 2e-3; };
    if (cad.length < 2 && oct(cad[0])) continue;                    // un solo tramo que ya es recto o a 45: nada que hacer
    const fuera = new Set(cad), wMax = Math.max(...cad.map((s) => s.w)), wMin = Math.min(...cad.map((s) => s.w));
    const nuevos = [];
    let i = 0;
    while (i < pts.length - 1) {
      let j = pts.length - 1, hecho = null;
      for (; j > i + 1 && !hecho; j--)
        for (const cam of caminos(pts[i], pts[j])) {
          for (const w of [wMax, wMin]) if (cam.every((p, k) => k === 0 || libre(net, cam[k - 1], p, w, fuera))) { hecho = { cam, w }; break; }
          if (hecho) break;
        }
      if (hecho) j++;                                  // el for ya resto uno de mas
      else { j = i + 1; hecho = { cam: [pts[i], pts[j]], w: cad[i].w }; }   // sin atajo: queda el tramo original
      for (let k = 1; k < hecho.cam.length; k++) nuevos.push({ net, a: hecho.cam[k - 1], b: hecho.cam[k], w: hecho.w });
      i = j;
    }
    const nota = (l) => l.length + 3 * l.filter((t) => !oct(t)).length;   // menos tramos y, sobre todo, menos angulos raros
    if (nota(nuevos) >= nota(cad)) continue;
    segs = segs.filter((s) => !fuera.has(s)).concat(nuevos);
  }
}

fs.copyFileSync(file, path.join(__dirname, "..", "MedidorFP_antes_de_suavizar.brd"));
brd = brd.replace(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g, (blk, name, body) => { const cab = blk.match(/^<signal[^>]*>/)[0];
  const resto = body.replace(/<wire ([^>]*)\/>\n?/g, (all, at) => (A(at).layer === "16" ? "" : all));
  const ws = segs.filter((s) => s.net === name && Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 1e-6)
    .map((s) => `<wire x1="${+s.a[0].toFixed(3)}" y1="${+s.a[1].toFixed(3)}" x2="${+s.b[0].toFixed(3)}" y2="${+s.b[1].toFixed(3)}" width="${s.w}" layer="16"/>`).join("\n");
  return `${cab}${resto.replace(/\s*$/, "")}\n${ws}\n</signal>`;
});
fs.writeFileSync(file, brd, "utf8");
console.log(`OK -> MedidorFP.brd: ${antes.tramos} tramos -> ${segs.length}; largo total ${antes.largo.toFixed(0)} -> ${largo(segs).toFixed(0)} mm`);
