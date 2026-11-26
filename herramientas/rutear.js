// Placa del medidor de factor de potencia RUTEADA en una sola cara (Bottom). Usa piezas y conexiones de generar.js.
// (copia del ruteador del Monitor Solar PCB Placa 4: una sola tierra, pads con su diametro real)
// 120 V: las redes L_IN, FASE y NEUTRO NO se rutean aca: sus pistas vienen dibujadas a mano en posiciones.js (HV_TRACKS,
// 2 mm). El ruteo de baja tension no puede acercarse a menos de HV_SEP (6 mm) de ese cobre, ni pasar por KEEPOUT ni
// por la ranura (SLOT). La verificacion final revisa 6 mm (120 V <-> baja tension) y 2.5 mm (fase <-> neutro).
// 1) acomoda las piezas (tabla PLACE), 2) rutea cada red con busqueda de caminos en una grilla de 0.254 mm
//    respetando la separacion, con reintentos (las redes que fallan pasan primero), 3) verifica con geometria
//    exacta (conexiones completas, separacion minima, borde) y 4) escribe MedidorFP.brd.
// Ejecutar:  node rutear.js
const fs = require("fs");
const path = require("path");
const { parts, nets, DEVSETS, PACKAGES, head, esc, f, W, LIB, HV, ANALOG, CLASSES } = require("./generar.js");
const isSup = () => false;
const PLACE = require("./posiciones.js");
const HV_W = PLACE.HV_W, HV_SEP = PLACE.HV_SEP, HV_FN = PLACE.HV_FN, HV_TRACKS = PLACE.HV_TRACKS || [];
const SLOT = PLACE.SLOT || [], SLOT_W = PLACE.SLOT_W || 0, KEEPOUT = PLACE.KEEPOUT || [];

const BW = PLACE.BW, BH = PLACE.BH;
const TRACK = +(process.env.TRACK || 0.8), CLEAR = +(process.env.CLEAR || 0.4), EDGE = +(process.env.EDGE || 1.0), STEP = 0.508;
// Placa 4: las redes analogicas de alta impedancia (entradas A0, A1, A3 y la salida del LM35) piden AX mm extra de separacion:
// las otras redes no pueden acercarse a menos de CLEAR + AX de su cobre (la fuga de la Placa 1 fue A1 pegada a SDA a 0.42 mm).
const AX = +(process.env.AX || 0.4);
const INF = (net) => HV.has(net) ? HV_SEP + TRACK / 2 : CLEAR + TRACK / 2 + (ANALOG.has(net) ? AX : 0);
const attrs = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const rotp = ([x, y], r) => ({ 0: [x, y], 90: [-y, x], 180: [-x, -y], 270: [y, -x] })[r || 0];

// ---------------------------------------------------------------- pads en la placa
const PKG = {};
for (const p of PACKAGES) {
  const name = p.match(/<package name="([^"]+)">/)[1];
  PKG[name] = { pads: [...p.matchAll(/<pad ([^>]*)\/>/g)].map((m) => { const a = attrs(m[1]); return { n: a.name, x: +a.x, y: +a.y, r: a.diameter ? +a.diameter / 2 : +a.drill / 2 + 0.45, sq: a.shape === "square" }; }), body: p };
}
const real = Object.keys(parts).filter((n) => !isSup(n) && !n.startsWith("JP")); // los JP los decide este ruteo
const padNet = {};
for (const [net, segs] of Object.entries(nets)) for (const s of segs) for (const [pn, pin] of s.pins)
  if (!pn.startsWith("JP")) for (const pd of DEVSETS[parts[pn][0]][3][pin].split(" ")) padNet[`${pn}.${pd}`] = net;
const PADS = []; // {id, net, x, y, r}
for (const n of real) {
  if (!PLACE[n]) throw new Error(`falta la posicion de ${n}`);
  const [X, Y, r] = PLACE[n];
  for (const pd of PKG[DEVSETS[parts[n][0]][2]].pads) {
    const [u, v] = rotp([pd.x, pd.y], r);
    PADS.push({ id: `${n}.${pd.n}`, net: padNet[`${n}.${pd.n}`] || null, x: +(X + u).toFixed(3), y: +(Y + v).toFixed(3), r: pd.r + (pd.sq ? 0.1 : 0) });
  }
}

// una sola tierra (GND), sin separar analogica y digital
for (const p of PADS) p.rnet = p.net;
const STAR_PAD = PADS.find((p) => p.id === "J1.2");
// agujeros de montaje (tornillos M3) en las esquinas
const HOLES = PLACE.HOLES || [], HOLE_D = 3.2, HOLE_KEEP = 3.0; // radio libre de piezas (cabeza del tornillo)

// ---------------------------------------------------------------- grilla
const NX = Math.round(BW / STEP) + 1, NY = Math.round(BH / STEP) + 1, N = NX * NY;
const cx = (i) => (i % NX) * STEP, cy = (i) => Math.floor(i / NX) * STEP;
const idx = (x, y) => Math.round(y / STEP) * NX + Math.round(x / STEP);
const netIds = Object.keys(nets);
const RNETS = netIds.slice();
const NID = Object.fromEntries(RNETS.map((n, i) => [n, i + 1]));
// cobre: lista de objetos {net, tipo: disco o tramo}
function stamp(occ, net, shape, inflate) { // marca celdas a distancia <= inflate de la figura
  const pad = inflate + (shape.r || 0) + (shape.w || 0) / 2;
  const xs = shape.pts.map((p) => p[0]), ys = shape.pts.map((p) => p[1]);
  const i0 = Math.max(0, Math.floor((Math.min(...xs) - pad) / STEP)), i1 = Math.min(NX - 1, Math.ceil((Math.max(...xs) + pad) / STEP));
  const j0 = Math.max(0, Math.floor((Math.min(...ys) - pad) / STEP)), j1 = Math.min(NY - 1, Math.ceil((Math.max(...ys) + pad) / STEP));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = i * STEP, y = j * STEP;
    const d = shape.pts.length === 1 ? Math.hypot(x - shape.pts[0][0], y - shape.pts[0][1]) : distPS([x, y], shape.pts);
    if (d <= pad) { const k = j * NX + i; occ[k] = occ[k] === 0 || occ[k] === net ? net : -1; }
  }
}
function distPS([px, py], [[ax, ay], [bx, by]]) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}
const distSS = (s1, s2) => {
  // cruce real de segmentos = distancia 0
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const d1 = cross(s2[0], s2[1], s1[0]), d2 = cross(s2[0], s2[1], s1[1]), d3 = cross(s1[0], s1[1], s2[0]), d4 = cross(s1[0], s1[1], s2[1]);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(distPS(s1[0], s2), distPS(s1[1], s2), distPS(s2[0], s1), distPS(s2[1], s1));
};

// ---------------------------------------------------------------- ruteo de una red (arbol: une pad por pad al cobre ya unido)
class Heap {
  constructor() { this.k = []; this.v = []; }
  push(key, val) { const k = this.k, v = this.v; let i = k.length; k.push(key); v.push(val);
    while (i > 0) { const p = (i - 1) >> 1; if (k[p] <= key) break; k[i] = k[p]; v[i] = v[p]; i = p; } k[i] = key; v[i] = val; }
  pop() { const k = this.k, v = this.v, top = v[0], last = k.length - 1, lk = k[last], lv = v[last]; k.pop(); v.pop();
    if (last > 0) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= last) break; if (c + 1 < last && k[c + 1] < k[c]) c++; if (k[c] >= lk) break; k[i] = k[c]; v[i] = v[c]; i = c; } k[i] = lk; v[i] = lv; }
    return top; }
  get size() { return this.k.length; }
}
const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
function simplify(pts) { // quita puntos intermedios alineados
  const out = [pts[0]];
  for (let k = 1; k < pts.length - 1; k++) {
    const a = out[out.length - 1], b = pts[k], c = pts[k + 1];
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(cr) > 1e-6) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
// --- ruteo con puentes de alambre (jumpers) cuando no hay paso en una sola cara
const JUMP_LENS = [10, 15, 20, 25, 30, 40, 50, 60].filter((L) => L <= +(process.env.JUMP_MAX || 60)); // largo del puente en celdas de 0.508 mm: de 5.08 a 20.32 mm
const JUMP_AFTER = +(process.env.JUMP_AFTER || 0); // vueltas de arrancar-y-re-rutear antes de permitir puentes
const JUMP_COST = +(process.env.JUMP_COST || 300);                // un puente "cuesta" como 150 mm de pista: solo si no hay otro camino
const JP_R = 0.85;                    // radio del pad de un puente
const padCells = (p) => { const out = [], r = Math.ceil(p.r / STEP), i0 = Math.round(p.x / STEP), j0 = Math.round(p.y / STEP);
  for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) if (i >= 0 && j >= 0 && i < NX && j < NY && Math.hypot(i * STEP - p.x, j * STEP - p.y) <= p.r) out.push(j * NX + i);
  return out; };
const STAR = new Uint8Array(N);
stamp(STAR, 1, { pts: [[STAR_PAD.x, STAR_PAD.y]], r: STAR_PAD.r }, CLEAR + TRACK + 0.8);
// cuerpos de las piezas: los puentes de alambre no pueden ir debajo de ninguna
const COMP = new Uint8Array(N);
for (const [hx, hy] of HOLES) stamp(COMP, 1, { pts: [[hx, hy]], r: HOLE_KEEP }, 0);
for (const n of real) {
  const [X, Y, r] = PLACE[n], body = PKG[DEVSETS[parts[n][0]][2]].body;
  const pts = [];
  for (const m of body.matchAll(/<wire ([^>]*)\/>/g)) { const a = attrs(m[1]); if (a.layer === "21") pts.push([+a.x1, +a.y1], [+a.x2, +a.y2]); }
  for (const m of body.matchAll(/<circle ([^>]*)\/>/g)) { const a = attrs(m[1]); if (a.layer === "21") { const R = +a.radius; pts.push([+a.x - R, +a.y - R], [+a.x + R, +a.y + R]); } }
  for (const m of body.matchAll(/<pad ([^>]*)\/>/g)) { const a = attrs(m[1]); pts.push([+a.x - 1, +a.y - 1], [+a.x + 1, +a.y + 1]); }
  const rp = pts.map((p) => rotp(p, r)).map(([u, v]) => [X + u, Y + v]);
  const xs = rp.map((p) => p[0]), ys = rp.map((p) => p[1]);
  for (let j = Math.max(0, Math.floor(Math.min(...ys) / STEP)); j <= Math.min(NY - 1, Math.ceil(Math.max(...ys) / STEP)); j++)
    for (let i = Math.max(0, Math.floor(Math.min(...xs) / STEP)); i <= Math.min(NX - 1, Math.ceil(Math.max(...xs) / STEP)); i++) COMP[j * NX + i] = 1;
}
// ninguna pieza encimada con otra ni fuera de la placa (rectangulo de serigrafia + pads)
{
  const R = {};
  for (const n of real) {
    const [X, Y, r] = PLACE[n], body = PKG[DEVSETS[parts[n][0]][2]].body, pts = [];
    for (const m of body.matchAll(/<wire ([^>]*)\/>/g)) { const a = attrs(m[1]); if (a.layer === "21") pts.push([+a.x1, +a.y1], [+a.x2, +a.y2]); }
    for (const m of body.matchAll(/<circle ([^>]*)\/>/g)) { const a = attrs(m[1]); if (a.layer === "21") { const q = +a.radius; pts.push([+a.x - q, +a.y - q], [+a.x + q, +a.y + q]); } }
    for (const m of body.matchAll(/<pad ([^>]*)\/>/g)) { const a = attrs(m[1]); const q = +a.drill / 2 + 0.45; pts.push([+a.x - q, +a.y - q], [+a.x + q, +a.y + q]); }
    const rp = pts.map((p) => rotp(p, r)).map(([u, v]) => [X + u, Y + v]);
    R[n] = [Math.min(...rp.map((p) => p[0])), Math.min(...rp.map((p) => p[1])), Math.max(...rp.map((p) => p[0])), Math.max(...rp.map((p) => p[1]))];
  }
  const bad = [];
  for (const a of real) {
    const A = R[a];
    if (A[0] < 0.5 || A[1] < 0.5 || A[2] > BW - 0.5 || A[3] > BH - 0.5) bad.push(`${a} se sale de la placa`);
    for (const b of real) if (a < b) { const B = R[b]; if (A[0] < B[2] - 0.2 && B[0] < A[2] - 0.2 && A[1] < B[3] - 0.2 && B[1] < A[3] - 0.2) bad.push(`${a} y ${b} se enciman`); }
  }
  for (const [hx, hy] of HOLES) for (const a of real) { const A = R[a];
    const dx = Math.max(A[0] - hx, 0, hx - A[2]), dy = Math.max(A[1] - hy, 0, hy - A[3]);
    if (Math.hypot(dx, dy) < HOLE_KEEP) bad.push(`${a} esta pegada al agujero de montaje (${hx}, ${hy})`); }
  if (bad.length) { console.error("PIEZAS MAL UBICADAS:\n  " + bad.join("\n  ")); process.exit(1); }
}
function attempt(order) {
  // obstaculos fijos: borde + pads
  const BASE = new Int16Array(N);
  const edgeCells = Math.ceil((EDGE + TRACK / 2) / STEP);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (i < edgeCells || j < edgeCells || i >= NX - edgeCells || j >= NY - edgeCells) BASE[j * NX + i] = -1;
  for (const p of PADS) stamp(BASE, p.rnet && !HV.has(p.rnet) ? NID[p.rnet] : p.rnet ? -1 : -2, { pts: [[p.x, p.y]], r: p.r }, INF(p.rnet));
  for (const [hx, hy] of HOLES) stamp(BASE, -1, { pts: [[hx, hy]], r: HOLE_D / 2 }, CLEAR + TRACK / 2);
  // 120 V: su cobre y 6 mm alrededor quedan prohibidos para la baja tension (y para los puentes de alambre)
  for (const [, s] of HV_TRACKS) stamp(BASE, -1, { pts: s, w: HV_W }, HV_SEP + TRACK / 2);
  for (const s of SLOT) stamp(BASE, -1, { pts: s, w: SLOT_W }, CLEAR + TRACK / 2);
  for (const [x1, y1, x2, y2] of KEEPOUT) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = i * STEP, y = j * STEP; if (x >= x1 && x <= x2 && y >= y1 && y <= y2) BASE[j * NX + i] = -1; }
  let FIXED, TOCC, BODY;
  const routed = {};                 // red -> {segs, jumps}
  const HIST = new Float32Array(N);  // celdas muy disputadas se encarecen
  const rebuild = () => {
    FIXED = BASE.slice(); TOCC = new Int16Array(N); BODY = new Uint8Array(N);
    for (const [net, r] of Object.entries(routed)) {
      const id = NID[net];
      for (const s of r.segs) stamp(TOCC, id, { pts: s, w: TRACK }, INF(net));
      for (const [a, b] of r.jumps) { for (const q of [a, b]) stamp(FIXED, id, { pts: [q], r: JP_R }, CLEAR + TRACK / 2); stamp(BODY, 1, { pts: [a, b], w: 0 }, 0.6); }
    }
  };
  rebuild();
  const R2 = Math.ceil((JP_R + CLEAR + TRACK / 2 - (CLEAR + TRACK)) / STEP) + 1;
  function routeNet(net, soft, P, allowJump) {
    const star = false;
    const id = NID[net], pads = [...PADS.filter((p) => p.rnet === net), ...(star ? [STAR_PAD] : [])];
    const freeHard = (c) => { const fx = FIXED[c]; return fx === 0 || fx === id || (star && STAR[c] === 1); };
    const free = (c) => { const t = TOCC[c]; return freeHard(c) && (t === 0 || t === id || (star && STAR[c] === 1)); };
    const pok = new Int8Array(N).fill(-1); // cache: entra un pad de puente en esta celda?
    const padOK = (c) => { if (pok[c] >= 0) return pok[c] === 1; if (COMP[c]) { pok[c] = 0; return false; } const i = c % NX, j = (c - i) / NX; let r = 1;
      for (let dj = -R2; dj <= R2 && r; dj++) for (let di = -R2; di <= R2; di++) { const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= NX || nj >= NY || !free(nj * NX + ni)) { r = 0; break; } }
      pok[c] = r; return r === 1; };
    const tree = new Uint8Array(N), segs = [], jumps = [], pisa = new Set();
    for (const c of padCells(pads[0])) tree[c] = 1;
    const left = pads.slice(1);
    while (left.length) {
      const target = new Int32Array(N).fill(-1);
      left.forEach((p, k) => { for (const c of padCells(p)) if (freeHard(c)) target[c] = k; });
      const dist = new Float32Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), pdir = new Int8Array(N).fill(-1), jmp = new Uint8Array(N);
      const h = new Heap();
      for (let k = 0; k < N; k++) if (tree[k] && freeHard(k)) { dist[k] = 0; h.push(0, k); }
      let hit = -1;
      while (h.size) {
        const c = h.pop(); if (target[c] >= 0) { hit = c; break; }
        const i = c % NX, j = (c - i) / NX, dc = dist[c];
        if (dc > dist[c]) continue;
        for (let d = 0; d < 8; d++) {
          const [di, dj, w] = DIRS[d], ni = i + di, nj = j + dj;
          if (ni < 0 || nj < 0 || ni >= NX || nj >= NY) continue;
          const n2 = nj * NX + ni;
          if (!freeHard(n2)) continue;
          if (d >= 4 && (!freeHard(j * NX + ni) || !freeHard(nj * NX + i))) continue;
          let cost = w + (pdir[c] >= 0 && pdir[c] !== d ? 0.6 : 0) + HIST[n2];
          const t = TOCC[n2];
          if (t !== 0 && t !== id) { if (!soft) continue; cost += P; }
          if (d >= 4 && !soft) { const a = TOCC[j * NX + ni], b = TOCC[nj * NX + i]; if ((a !== 0 && a !== id) || (b !== 0 && b !== id)) continue; }
          const nd = dc + cost;
          if (nd < dist[n2]) { dist[n2] = nd; prev[n2] = c; pdir[n2] = d; jmp[n2] = 0; h.push(nd, n2); }
        }
        if (allowJump && padOK(c)) for (let d = 0; d < 4; d++) for (const L of JUMP_LENS) {
          const [di, dj] = DIRS[d], ni = i + di * L, nj = j + dj * L;
          if (ni < 0 || nj < 0 || ni >= NX || nj >= NY) continue;
          const n2 = nj * NX + ni;
          if (!padOK(n2)) continue;
          let ok = true;
          for (let s = 1; s < L && ok; s++) { const m = (j + dj * s) * NX + (i + di * s); const fx = FIXED[m]; if ((fx !== 0 && fx !== id) || BODY[m]) ok = false; } // cable aislado: puede pasar por encima de una pieza
          if (!ok) continue;
          const nd = dc + JUMP_COST + L;
          if (nd < dist[n2]) { dist[n2] = nd; prev[n2] = c; pdir[n2] = -1; jmp[n2] = 1; h.push(nd, n2); }
        }
      }
      if (hit < 0) return null;
      const cells = []; for (let c = hit; c >= 0; c = prev[c]) { cells.push(c); if (tree[c]) break; }
      cells.reverse();
      for (const c of cells) { const t = TOCC[c]; if (t > 0 && t !== id) { pisa.add(RNETS[t - 1]); HIST[c] += 1.5; } }
      const p = left.splice(target[hit], 1)[0];
      const pieces = [[]];
      for (const c of cells) {
        const pt = [+cx(c).toFixed(3), +cy(c).toFixed(3)];
        if (jmp[c]) { const cur = pieces[pieces.length - 1]; jumps.push([cur[cur.length - 1], pt]); pieces.push([]); }
        pieces[pieces.length - 1].push(pt);
      }
      pieces[pieces.length - 1].push([p.x, p.y]);
      const allPads = [...PADS, ...jumps.flat().map((q) => ({ net, x: q[0], y: q[1], r: JP_R }))];
      const startPad = allPads.find((q) => q.net === net && Math.hypot(q.x - pieces[0][0][0], q.y - pieces[0][0][1]) <= q.r + 1e-6);
      if (startPad && (startPad.x !== pieces[0][0][0] || startPad.y !== pieces[0][0][1])) pieces[0].unshift([startPad.x, startPad.y]);
      for (const pc of pieces) {
        const pts = simplify(pc);
        for (let k = 0; k < pts.length - 1; k++) {
          const s = [pts[k], pts[k + 1]];
          if (Math.hypot(s[0][0] - s[1][0], s[0][1] - s[1][1]) < 1e-6) continue;
          segs.push(s); stamp(tree, 1, { pts: s, w: 0 }, 0.01);
          if (!soft) stamp(TOCC, id, { pts: s, w: TRACK }, INF(net));
        }
      }
      for (const [a, b] of jumps) for (const q of [a, b]) { stamp(tree, 1, { pts: [q], r: JP_R }, 0); if (!soft) stamp(FIXED, id, { pts: [q], r: JP_R }, CLEAR + TRACK / 2); }
      for (const c of padCells(p)) tree[c] = 1;
    }
    return { segs, jumps, pisa };
  }
  const queue = order.slice(), failed = new Set();
  let it = 0, P = 30;
  while (queue.length && it < +(process.env.MAX_IT || 600)) {
    it++;
    if (it % 25 === 0) console.log(`  vuelta ${it} de 600 maximo, quedan ${queue.length} redes en cola`);
    const net = queue.shift();
    // 1) camino libre sin puentes; 2) arrancar pistas que estorban (sin puentes) mientras queden vueltas;
    // 3) recien ahi, con puentes de alambre
    const tarde = it > JUMP_AFTER;
    let r = routeNet(net, false, P, tarde);
    if (!r) {
      r = routeNet(net, true, P, tarde) || routeNet(net, true, P, true);
      if (!r) { failed.add(net); continue; }
      for (const n2 of r.pisa) { delete routed[n2]; if (!queue.includes(n2)) queue.push(n2); }
      if (it % 30 === 0) P *= 1.5;
    }
    routed[net] = { segs: r.segs, jumps: r.jumps };
    rebuild();
  }
  for (const n of queue) failed.add(n);
  const tracks = {}, jumpers = [];
  for (const [net, r] of Object.entries(routed)) { tracks[net] = r.segs; for (const [a, b] of r.jumps) jumpers.push({ net, a, b }); }
  return { tracks, jumpers, failed: [...failed], it };
}

// probar varios ordenes y quedarse con el que usa menos puentes
const sizeOf = (n) => PADS.filter((p) => p.rnet === n).length + (n === "GND_A" ? 1 : 0);
const span = (n) => { const ps = [...PADS.filter((p) => p.rnet === n), ...(n === "GND_A" ? [STAR_PAD] : [])], xs = ps.map((p) => p.x), ys = ps.map((p) => p.y); return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys); };
const routable = RNETS.filter((n) => sizeOf(n) > 1 && !HV.has(n));
const ORDERS = {
  // el microfono primero: su pista (punto mas sensible al ruido) toma el camino mas corto, sin puentes
  "redes cortas primero": routable.slice().sort((a, b) => span(a) - span(b)),
  "alimentacion primero": routable.slice().sort((a, b) => sizeOf(b) - sizeOf(a)),
  "GND primero, despues cortas": ["GND", ...routable.filter((n) => n !== "GND").sort((a, b) => span(a) - span(b))],
  "analogicas primero, despues cortas": ["V_SENSE", "I_SENSE", "I_RAW", ...routable.filter((n) => !ANALOG.has(n)).sort((a, b) => span(a) - span(b))],
  "alimentacion primero, despues cortas": ["GND", "5V", "3V3", ...routable.filter((n) => !["GND", "5V", "3V3"].includes(n)).sort((a, b) => span(a) - span(b))],
  "primero elegidas": [...(process.env.PRIMERO||"").split(",").filter(Boolean), ...routable.filter((n) => !(process.env.PRIMERO||"").split(",").includes(n)).sort((a, b) => span(a) - span(b))],
  "pocas patas primero": routable.slice().sort((a, b) => sizeOf(a) - sizeOf(b) || span(a) - span(b)),
};
if (process.env.SOLO) { // diagnostico: SOLO=red1,red2 rutea cada red sola en la placa vacia
  for (const n of process.env.SOLO.split(",")) { const r = attempt([n]); console.log(`${n} sola: ${r.failed.length ? "NO SE PUEDE" : "ok"} (${r.jumpers.length} puentes)`); }
  process.exit(0);
}
let best = null;
for (const [name, order] of Object.entries(ORDERS).filter(([n]) => !process.env.ORDEN || process.env.ORDEN.split("|").includes(n))) {
  const r = attempt(order);
  console.log(`orden "${name}": ${r.it} vueltas, ${r.failed.length ? "faltan " + r.failed.join(", ") + ", " : ""}${r.jumpers.length} puentes`);
  if (!best || r.failed.length < best.failed.length || (r.failed.length === best.failed.length && r.jumpers.length < best.jumpers.length)) best = r;
}
const { tracks, jumpers, failed } = best;
for (const [net, s] of HV_TRACKS) (tracks[net] = tracks[net] || []).push(s);
const WID = (net) => (HV.has(net) ? HV_W : TRACK);

// los puentes pasan a ser piezas JP1.. con sus dos pads
// (pad 1 = extremo izquierdo si es horizontal, inferior si es vertical: asi coincide con la huella rotada)
jumpers.forEach((j, k) => {
  const name = `JP${k + 1}`;
  if (j.a[0] > j.b[0] + 1e-6 || j.a[1] > j.b[1] + 1e-6) [j.a, j.b] = [j.b, j.a];
  j.name = name; j.len = +Math.hypot(j.b[0] - j.a[0], j.b[1] - j.a[1]).toFixed(2);
  j.rot = Math.abs(j.b[0] - j.a[0]) > 1e-6 ? 0 : 90;
  j.c = [+((j.a[0] + j.b[0]) / 2).toFixed(3), +((j.a[1] + j.b[1]) / 2).toFixed(3)];
  for (const [pd, q] of [["1", j.a], ["2", j.b]]) PADS.push({ id: `${name}.${pd}`, net: j.net, x: q[0], y: q[1], r: JP_R });
});
console.log(`ruteo: ${failed.length ? "faltan " + failed.join(", ") : "TODO RUTEADO"} con ${jumpers.length} puentes de alambre`);



// ---------------------------------------------------------------- verificacion con geometria exacta
const errs = [];
for (const net of netIds) {
  const segs = tracks[net] || [], pads = PADS.filter((p) => p.net === net);
  // conectividad: pads y tramos unidos
  const nodes = [...segs.map((s, i) => ({ k: "s" + i, s })), ...pads.map((p) => ({ k: p.id, p }))];
  const par = Object.fromEntries(nodes.map((n) => [n.k, n.k])); const find = (k) => (par[k] === k ? k : (par[k] = find(par[k])));
  for (const a of nodes) for (const b of nodes) if (a !== b) {
    const t = a.p && b.p ? Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) < 0.01 : a.s && b.s ? distSS(a.s, b.s) < 1e-3 : a.s && b.p ? distPS([b.p.x, b.p.y], a.s) <= b.p.r : b.s && a.p ? distPS([a.p.x, a.p.y], b.s) <= a.p.r : false;
    if (t) par[find(a.k)] = find(b.k);
  }
  for (const j of jumpers) if (j.net === net) par[find(j.name + ".1")] = find(j.name + ".2");
  if (pads.length > 1 && new Set(nodes.map((n) => find(n.k))).size !== 1) errs.push(`${net}: no quedo todo unido`);
  // separacion exigida entre dos redes: 6 mm entre 120 V y baja tension, 2.5 mm entre fase y neutro, CLEAR el resto
  const need = (a, b) => (HV.has(a) !== HV.has(b) ? HV_SEP : HV.has(a) ? HV_FN : CLEAR);
  for (const s of segs) {
    for (const p of PADS) if (p.net !== net) { const g = distPS([p.x, p.y], s) - WID(net) / 2 - p.r; if (g < need(net, p.net) - 0.02) errs.push(`${net} pasa a ${g.toFixed(2)} mm del pad ${p.id}`); }
    for (const n2 of netIds) if (n2 !== net) for (const s2 of tracks[n2] || []) { const g = distSS(s, s2) - WID(net) / 2 - WID(n2) / 2; if (g < need(net, n2) - 0.02) errs.push(`${net} a ${g.toFixed(2)} mm de ${n2}`); }
    for (const q of s) if (q[0] < EDGE || q[1] < EDGE || q[0] > BW - EDGE || q[1] > BH - EDGE) errs.push(`${net} muy cerca del borde`);
    for (const sl of SLOT) if (distSS(s, sl) - WID(net) / 2 - SLOT_W / 2 < CLEAR - 0.02) errs.push(`${net} pisa la ranura`);
  }
}
// pads de 120 V contra pads de otras redes (fase-neutro dentro de las borneras, y contra la baja tension)
for (const p of PADS) if (HV.has(p.net)) for (const q of PADS) if (q !== p && q.net !== p.net) {
  const g = Math.hypot(p.x - q.x, p.y - q.y) - p.r - q.r, lim = HV.has(q.net) ? HV_FN : HV_SEP;
  if (g < lim - 0.1) errs.push(`pad ${p.id} (${p.net}) a ${g.toFixed(2)} mm de ${q.id} (${q.net || "sin red"})`);
}
{ // resumen de separaciones reales
  let hvlv = Infinity, fn = Infinity;
  const hvSegs = HV_TRACKS.map(([n, s]) => ({ n, s, w: HV_W })), lvSegs = netIds.filter((n) => !HV.has(n)).flatMap((n) => (tracks[n] || []).map((s) => ({ n, s, w: TRACK })));
  const hvPads = PADS.filter((p) => HV.has(p.net)), lvPads = PADS.filter((p) => !HV.has(p.net));
  for (const a of hvSegs) { for (const b of lvSegs) hvlv = Math.min(hvlv, distSS(a.s, b.s) - a.w / 2 - b.w / 2);
    for (const p of lvPads) hvlv = Math.min(hvlv, distPS([p.x, p.y], a.s) - a.w / 2 - p.r);
    for (const b of hvSegs) if (b.n !== a.n) fn = Math.min(fn, distSS(a.s, b.s) - a.w / 2 - b.w / 2);
    for (const p of hvPads) if (p.net !== a.n) fn = Math.min(fn, distPS([p.x, p.y], a.s) - a.w / 2 - p.r); }
  for (const p of hvPads) { for (const b of lvSegs) hvlv = Math.min(hvlv, distPS([p.x, p.y], b.s) - b.w / 2 - p.r);
    for (const q of hvPads) if (q.net !== p.net) fn = Math.min(fn, Math.hypot(p.x - q.x, p.y - q.y) - p.r - q.r); }
  console.log(`120 V: minimo ${hvlv.toFixed(2)} mm hasta la baja tension (pide ${HV_SEP}), ${fn.toFixed(2)} mm entre fase y neutro (pide ${HV_FN})`);
}
{
  for (const [hx, hy] of HOLES) for (const [net, segs] of Object.entries(tracks)) for (const sg of segs)
    if (distPS([hx, hy], sg) - TRACK / 2 - HOLE_D / 2 < CLEAR - 0.02) errs.push(`${net} pasa muy cerca del agujero (${hx}, ${hy})`);
}
const uniq = [...new Set(errs)];
fs.writeFileSync(path.join(__dirname, "ruteo_debug.json"), JSON.stringify({ BW, BH, tracks, jumpers, failed, pads: PADS }));
console.log(failed.length ? `SIN RUTEAR: ${failed.join(", ")}` : "Todas las redes ruteadas");
console.log(uniq.length ? "ERRORES DE VERIFICACION:\n  " + uniq.slice(0, 40).join("\n  ") : "Verificacion OK: todo unido, separacion >= 0.4 mm, nada en el borde");

// ---------------------------------------------------------------- puentes -> esquema (JP1.. en puentes.json) y huellas
if (failed.length || uniq.length) { console.error("No se escribe la placa: el ruteo no quedo completo y verificado."); process.exit(1); }
fs.writeFileSync(path.join(__dirname, "puentes.json"), JSON.stringify(jumpers.map((j) => ({ name: j.name, net: j.net, len: j.len })), null, 1));
console.log(require("child_process").execSync("node generar.js", { cwd: __dirname }).toString().trim());
// la placa usa exactamente las mismas huellas que el esquema recien generado (incluye las de los puentes)
const schPackages = fs.readFileSync(path.join(__dirname, "..", "MedidorFP.sch"), "utf8").match(/<packages>\n([\s\S]*?)\n<\/packages>/)[1];
for (const j of jumpers) if (!schPackages.includes(`<package name="PUENTE_${j.len}">`)) throw new Error(`falta la huella PUENTE_${j.len} en el esquema`);

// ---------------------------------------------------------------- escribir la placa
const brd = head(`<grid distance="0.5" unitdist="mm" unit="mm" style="lines" multiple="1" display="no" altdistance="0.1" altunitdist="mm" altunit="mm"/>`,
`<board>
<plain>
${[W(0, 0, BW, 0, 20, 0), W(BW, 0, BW, BH, 20, 0), W(BW, BH, 0, BH, 20, 0), W(0, BH, 0, 0, 20, 0)].join("\n")}
${HOLES.map(([hx, hy]) => `<hole x="${hx}" y="${hy}" drill="${HOLE_D}"/>`).join("\n")}
${SLOT.map(([a, b]) => W(a[0], a[1], b[0], b[1], 46, SLOT_W)).join("\n")}
</plain>
<libraries>
<library name="${LIB}">
<packages>
${schPackages}
</packages>
</library>
</libraries>
<attributes>
</attributes>
<variantdefs>
</variantdefs>
<classes>
<class number="0" name="default" width="${TRACK}" drill="0">
<clearance class="0" value="${CLEAR}"/>
</class>
<class number="1" name="120V" width="${HV_W}" drill="0">
<clearance class="0" value="${HV_SEP}"/>
<clearance class="1" value="${HV_FN}"/>
</class>
</classes>
<elements>
${real.map((n) => { const [x, y, r] = PLACE[n]; return `<element name="${n}" library="${LIB}" package="${DEVSETS[parts[n][0]][2]}" value="${esc(parts[n][1])}" x="${f(x)}" y="${f(y)}"${r ? ` rot="R${r}"` : ""}/>`; }).join("\n")}
${jumpers.map((j) => `<element name="${j.name}" library="${LIB}" package="PUENTE_${j.len}" value="PUENTE ${j.len} mm" x="${f(j.c[0])}" y="${f(j.c[1])}"${j.rot ? ` rot="R${j.rot}"` : ""}/>`).join("\n")}
</elements>
<signals>
${netIds.map((net) => `<signal name="${esc(net)}"${HV.has(net) ? ' class="1"' : ""}>\n` +
  PADS.filter((p) => p.net === net).map((p) => { const [e, pd] = p.id.split("."); return `<contactref element="${e}" pad="${esc(pd)}"/>`; }).join("\n") + "\n" +
  (tracks[net] || []).map(([a, b]) => W(a[0], a[1], b[0], b[1], 16, WID(net))).join("\n") + "\n</signal>").join("\n")}
</signals>
</board>`);
fs.writeFileSync(path.join(__dirname, "..", "MedidorFP.brd"), brd, "utf8");
console.log(`OK -> MedidorFP.brd (${BW} x ${BH} mm, una cara, pistas de ${TRACK} mm)`);
// nombre y valor fijos en cada pieza (Fusion no dibuja los >NAME / >VALUE automaticos de un .brd importado)
console.log(require("child_process").execSync("node nombres_placa.js", { cwd: __dirname }).toString().trim());
if (failed.length || uniq.length) process.exitCode = 1;
