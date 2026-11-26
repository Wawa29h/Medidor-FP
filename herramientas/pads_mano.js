// Tamano de los pads para hacer la placa a mano (lo usan imprimir_pdf.js y revision_detallada.js).
// - Anillo de cobre de 0.45 mm alrededor del agujero; los cuadrados (pin 1) del mismo tamano que los redondos.
// - Si dos pads de la misma pieza quedan a menos de 0.45 mm (electroliticos de 2 mm), se achican hasta dejar
//   0.45 mm entre ellos, sin bajar de 0.3 mm de anillo.
// - El ruteador conto los pads un poco mas grandes (cuadrados +0.15 mm), asi que algunas pistas terminan en el borde
//   del pad original: esas puntas se alargan hasta el centro del pad (siempre por dentro del pad original, que ya
//   estaba separado de las otras redes), para que nunca queden sin tocar el pad.
function ajustarPads(list) {
  for (const p of list) { p.R0 = p.d / 2 + 0.45 + (p.sq ? 0.15 : 0); p.R = p.d / 2 + 0.45; }
  for (const p of list) for (const q of list) if (p !== q && p.el === q.el) {
    const c = Math.hypot(p.x - q.x, p.y - q.y), gap = c - p.R - q.R;
    if (gap < 0.45) { const R = Math.max((c - 0.45) / 2, 0); p.R = Math.max(Math.min(p.R, R), p.d / 2 + 0.3); q.R = Math.max(Math.min(q.R, R), q.d / 2 + 0.3); }
  }
  return list;
}
// tracks: [{net, a:[x,y], b:[x,y], w}] ; pads: [{x, y, R, R0, net}] -> tramos extra hasta el centro del pad
function alargarPuntas(tracks, pads) {
  const extra = [];
  for (const t of tracks) for (const q of [t.a, t.b]) for (const p of pads) {
    if (p.net !== t.net) continue;
    const d = Math.hypot(q[0] - p.x, q[1] - p.y);
    if (d <= p.R0 + 1e-6 && d > p.R - t.w / 2 - 0.05 && d > 1e-6) extra.push({ net: t.net, a: q, b: [p.x, p.y], w: t.w });
  }
  return extra;
}
module.exports = { ajustarPads, alargarPuntas };
