// Pads gruesos para planchado: cada pad crece (en rondas, todos parejo) hasta un anillo de 1 mm alrededor del
// agujero, siempre a >= CL mm del cobre de otras redes, de los agujeros de montaje y del borde. Los que quedan
// cortos (filas de 2.54 mm) se alargan en ovalo hacia los costados de la fila, donde suele haber lugar.
// Pad = segmento (x,y) +- L*(ux,uy) con radio R; L = 0 es un circulo. Los cuadrados (pin 1) no se alargan.
const CL = 0.6, EDGE = 0.8, STEP = 0.05, ANILLO = 1.0, OVAL_MAX = 0.9;
// un pad no crece a menos de CL + 0.4 mm de una pista analogica (V_SENSE, I_RAW, I_SENSE);
// 120 V: entre fase y neutro quedan >= 2.5 mm y hasta la baja tension >= 6 mm
const ANALOG = new Set(["V_SENSE", "I_RAW", "I_SENSE"]), HV = new Set(["L_IN", "FASE", "NEUTRO"]);
const sepPT = (n1, n2) => (HV.has(n1) !== HV.has(n2) ? 6.0 : HV.has(n1) && HV.has(n2) ? 2.5 : CL + (ANALOG.has(n1) || ANALOG.has(n2) ? 0.4 : 0));

const distPS = ([px, py], [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const cr = (o, p, q) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
const distSS = (a, b, c, d) => (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) ? 0 :
  Math.min(distPS(a, c, d), distPS(b, c, d), distPS(c, a, b), distPS(d, a, b));

const ends = (p) => [[p.x - p.L * p.ux, p.y - p.L * p.uy], [p.x + p.L * p.ux, p.y + p.L * p.uy]];
const distPR = ([px, py], [x0, y0, x1, y1]) => Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1));
function distSR(a, b, r) { // segmento a-b contra rectangulo [x0,y0,x1,y1]
  const C = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
  if (distPR(a, r) === 0 || distPR(b, r) === 0) return 0;
  for (let k = 0; k < 4; k++) if (distSS(a, b, C[k], C[(k + 1) % 4]) === 0) return 0;
  return Math.min(distPR(a, r), distPR(b, r), ...C.map((c) => distPS(c, a, b)));
}
// distancia entre el cobre de un pad y un segmento de radio rs (pista u otro pad redondo/ovalado)
const distPadSeg = (p, a, b, rs) => p.sq ? distSR(a, b, [p.x - p.R, p.y - p.R, p.x + p.R, p.y + p.R]) - rs
  : distSS(...ends(p), a, b) - p.R - rs;
const distPadPad = (p, q) => (q.sq && !p.sq) ? distPadPad(q, p)
  : q.sq ? distSR(...ends(p), [q.x - q.R, q.y - q.R, q.x + q.R, q.y + q.R]) - (p.sq ? 0 : p.R) // cuadrado-cuadrado: aproximado
  : distPadSeg(p, ...ends(q), q.R);

// pads: [{el, net, x, y, d, sq, R}] (R ya ajustado por pads_mano) ; tracks: [{net, x1,y1,x2,y2,width}]
function engrosarPads(pads, tracks, holes, BW, BH) {
  for (const p of pads) {
    p.L = 0; p.ux = 0; p.uy = 1;
    const vec = pads.filter((q) => q !== p && q.el === p.el).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (vec) { const dx = vec.x - p.x, dy = vec.y - p.y, m = Math.hypot(dx, dy); p.ux = -dy / m; p.uy = dx / m; } // perpendicular a la fila
  }
  const ok = (p) => {
    const [a, b] = ends(p), r = p.sq ? p.R * Math.SQRT2 : p.R;
    for (const q of [a, b]) if (q[0] - r < EDGE || q[1] - r < EDGE || q[0] + r > BW - EDGE || q[1] + r > BH - EDGE) return false;
    return pads.every((q) => q === p || q.net === p.net || distPadPad(p, q) >= (HV.has(p.net) || HV.has(q.net) ? sepPT(p.net, q.net) : CL)) &&
      tracks.every((t) => t.net === p.net || distPadSeg(p, [+t.x1, +t.y1], [+t.x2, +t.y2], +t.width / 2) >= sepPT(p.net, t.net)) &&
      holes.every((h) => distPadSeg(p, [+h.x, +h.y], [+h.x, +h.y], +h.drill / 2) >= CL);
  };
  const crecer = (campo, max) => { // en rondas: todos crecen un paso; el que choca se queda donde estaba
    const parado = new Set();
    let algo = true;
    while (algo) { algo = false;
      for (const p of pads) { if (parado.has(p) || p[campo] + STEP > max(p) + 1e-9) continue;
        p[campo] += STEP; if (ok(p)) algo = true; else { p[campo] -= STEP; parado.add(p); } }
    }
  };
  const achicar = (p) => { while (!ok(p) && p.R - STEP >= p.d / 2 + 0.3) p.R -= STEP; };
  for (const p of pads) { // los que ya venian muy pegados se achican; un cuadrado que ni asi entra se vuelve redondo
    const R0 = p.R; achicar(p);
    if (!ok(p) && p.sq) { p.sq = false; p.R = R0; achicar(p); }
  }
  crecer("R", (p) => p.d / 2 + ANILLO);
  crecer("L", (p) => (p.sq ? 0 : Math.min(OVAL_MAX, Math.max(0, p.d / 2 + ANILLO + 0.5 - p.R))));
  return pads;
}
module.exports = { engrosarPads, CL };
