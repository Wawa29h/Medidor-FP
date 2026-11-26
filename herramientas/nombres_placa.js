// Fija en cada pieza de la placa su NOMBRE (R1, U3...) y su VALOR (1k, LM358...) como atributos "smashed",
// DENTRO del dibujo de la pieza (serigrafia), para que la placa no se vea desordenada.
// Fusion no dibuja los textos automaticos >NAME / >VALUE de las huellas de un .brd importado; asi si se ven.
// Reglas: el texto va a lo largo del lado largo de la pieza (horizontal o vertical, siempre legible);
// si las patas quedan dentro del dibujo (capacitores, LED, reguladores...), el nombre va de un lado de las patas
// y el valor del otro, sin pisar ningun pad. Los puentes de alambre llevan solo el nombre, encima del alambre.
// Se corre despues de rutear.js:  node nombres_placa.js [archivo.brd]
const fs = require("fs"), path = require("path");
const file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, "..", "MedidorFP.brd");
let brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const f = (v) => (+(+v).toFixed(3)).toString();
const ROT = { 0: ([x, y]) => [x, y], 90: ([x, y]) => [-y, x], 180: ([x, y]) => [-x, -y], 270: ([x, y]) => [y, -x] };
const CW = 0.78;     // ancho de un caracter = 0.78 x tamano (fuente vectorial, con margen)
const SMAX = 1.2, SMIN = 0.6, M = 0.25; // tamanos de texto y margen al borde del dibujo

// dibujo (capa 21) y pads de cada huella, en coordenadas de la huella
const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) {
  const pts = [], pads = [];
  for (const w of m[2].matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]); if (a.layer !== "21") continue;
    pts.push([+a.x1, +a.y1], [+a.x2, +a.y2]);
    // los arcos (muesca del DIP) quedan dentro de la caja de sus extremos
  }
  for (const c of m[2].matchAll(/<circle ([^>]*)\/>/g)) { const a = A(c[1]); if (a.layer !== "21") continue; const r = +a.radius; pts.push([+a.x - r, +a.y - r], [+a.x + r, +a.y + r]); }
  for (const c of m[2].matchAll(/<rectangle ([^>]*)\/>/g)) { const a = A(c[1]); if (a.layer !== "21") continue; pts.push([+a.x1, +a.y1], [+a.x2, +a.y2]); }
  for (const d of m[2].matchAll(/<pad ([^>]*)\/>/g)) { const a = A(d[1]); pads.push([+a.x, +a.y, +a.drill / 2 + 0.55]); }
  // piezas redondas (electroliticos, LED, microfono, buzzer): circulo centrado y sin rectangulo
  const circ = [...m[2].matchAll(/<circle ([^>]*)\/>/g)].map((c) => A(c[1])).filter((c) => c.layer === "21" && Math.abs(+c.x) < 0.01 && Math.abs(+c.y) < 0.01);
  const circR = circ.length && !/<wire [^>]*layer="21"/.test(m[2]) ? Math.max(...circ.map((c) => +c.radius)) : 0;
  PK[m[1]] = { pts, pads, circR, jumper: m[1].startsWith("PUENTE") };
}
// el dibujo de los TO-92 es la cara plana mas el arco: caja fija
for (const n of Object.keys(PK)) if (n.startsWith("TO92")) PK[n].pts = [[-2.6, -1.6], [2.6, 2.6]];

const fit = (text, len) => Math.min(SMAX, len / (text.length * CW));
// una linea de texto (rot 0 o 90) centrada en (cx, cy); devuelve el atributo
function line(kind, text, cx, cy, s, vertical, layer) {
  const w = text.length * CW * s;
  return vertical
    ? `<attribute name="${kind}" x="${f(cx + s / 2)}" y="${f(cy - w / 2)}" size="${f(s)}" layer="${layer}" rot="R90"/>`
    : `<attribute name="${kind}" x="${f(cx - w / 2)}" y="${f(cy - s / 2)}" size="${f(s)}" layer="${layer}"/>`;
}

let n = 0, chicas = [];
brd = brd.replace(/<element ([^>]*?)\/>|<element ([^>]*?)>[\s\S]*?<\/element>/g, (all, a1, a2) => {
  const a = A(a1 || a2), r = +(a.rot || "R0").slice(1), X = +a.x, Y = +a.y, pk = PK[a.package];
  if (!pk || !pk.pts.length) return all;
  const tr = (p) => { const [u, v] = ROT[r](p); return [X + u, Y + v]; };
  const bp = pk.pts.map(tr), x0 = Math.min(...bp.map((p) => p[0])), x1 = Math.max(...bp.map((p) => p[0]));
  const y0 = Math.min(...bp.map((p) => p[1])), y1 = Math.max(...bp.map((p) => p[1]));
  const pads = pk.pads.map(([x, y, rr]) => [...tr([x, y]), rr]);
  const name = a.name, value = a.value;
  let at;
  if (pk.jumper) { // puente: solo el nombre, pequeno, encima del alambre
    const vertical = y1 - y0 > x1 - x0, s = 0.8;
    at = [vertical ? line("NAME", name, x0 - 0.9, (y0 + y1) / 2, s, true, 25) : line("NAME", name, (x0 + x1) / 2, y1 + 0.9, s, false, 25)];
  } else {
    // el texto corre a lo largo del lado largo; en las piezas redondas, a lo largo de la fila de patas
    const vertical = pk.circR && pads.length >= 2 ? Math.abs(pads[1][1] - pads[0][1]) > Math.abs(pads[1][0] - pads[0][0]) : y1 - y0 > x1 - x0;
    // coordenadas "a lo largo" (L) y "a lo ancho" (T) del dibujo
    const L0 = vertical ? y0 : x0, L1 = vertical ? y1 : x1, T0 = vertical ? x0 : y0, T1 = vertical ? x1 : y1;
    const inside = pads.filter(([x, y]) => x > x0 && x < x1 && y > y0 && y < y1);
    const padT = (p) => (vertical ? p[0] : p[1]), padL = (p) => (vertical ? p[1] : p[0]);
    // patas dentro del dibujo en una fila a lo largo: nombre de un lado de la fila y valor del otro
    const fila = inside.length >= 2 && Math.max(...inside.map(padT)) - Math.min(...inside.map(padT)) < 0.5;
    // las patas pegadas a los extremos (resistencias, capacitores ceramicos) acortan el espacio a lo largo
    let l0 = L0 + M, l1 = L1 - M;
    if (!fila) for (const p of pads) { const t = padT(p), l = padL(p);
      if (t + p[2] > T0 && t - p[2] < T1) { if (l < (L0 + L1) / 2) l0 = Math.max(l0, l + p[2] + 0.15); else l1 = Math.min(l1, l - p[2] - 0.15); } }
    const len = l1 - l0, lc = (l0 + l1) / 2;
    const put = (kind, text, t, s, layer) => (vertical ? line(kind, text, t, lc, s, true, layer) : line(kind, text, lc, t, s, false, layer));
    // texto R90 se lee de abajo hacia arriba: su "arriba" es -x. La linea de arriba (nombre) va del lado -x
    const up = vertical ? -1 : 1;
    // tamano minimo legible adentro; si no cabe, el valor (o los dos) va pegado afuera del dibujo
    const OK = 0.7, OUT = 0.9;
    const above = up > 0 ? T1 + 0.3 + OUT / 2 : T0 - 0.3 - OUT / 2, below = up > 0 ? T0 - 0.3 - OUT / 2 : T1 + 0.3 + OUT / 2;
    let sIn, both, sName, tName;
    if (fila) {
      const pt = inside.map(padT), rmax = Math.max(...inside.map((p) => p[2]));
      const lo = Math.min(...pt) - rmax - 0.1, hi = Math.max(...pt) + rmax + 0.1;
      const bandA = up > 0 ? [hi, T1 - M] : [T0 + M, lo], bandB = up > 0 ? [T0 + M, lo] : [hi, T1 - M]; // A = nombre, B = valor
      // en una pieza redonda el ancho disponible se achica hacia el borde del circulo
      const inCirc = (text, band) => { const near = Math.min(Math.abs(band[0] - padT([X, Y])), Math.abs(band[1] - padT([X, Y]))), R = pk.circR - M;
        for (let s = Math.min(SMAX, band[1] - band[0]); s > 0.3; s -= 0.05) if (text.length * CW * s <= 2 * Math.sqrt(Math.max(0, R * R - (near + s) ** 2))) return s; return 0; };
      const sA = pk.circR ? inCirc(name, bandA) : Math.min(fit(name, len), bandA[1] - bandA[0]), sB = pk.circR ? inCirc(value, bandB) : Math.min(fit(value, len), bandB[1] - bandB[0]);
      sIn = Math.min(sA, sB);
      both = (s) => [put("NAME", name, (bandA[0] + bandA[1]) / 2, s, 25), put("VALUE", value, (bandB[0] + bandB[1]) / 2, s, 21)];
      const big = bandA[1] - bandA[0] >= bandB[1] - bandB[0] ? bandA : bandB;
      sName = Math.min(fit(name, len), big[1] - big[0]); tName = (big[0] + big[1]) / 2;
    } else {
      const H = T1 - T0 - 2 * M, gap = 0.25, tc = (T0 + T1) / 2;
      sIn = Math.min(fit(name, len), fit(value, len), (H - gap) / 2);
      both = (s) => [put("NAME", name, tc + (up * (s + gap)) / 2, s, 25), put("VALUE", value, tc - (up * (s + gap)) / 2, s, 21)];
      sName = Math.min(fit(name, len), H); tName = tc;
    }
    if (sIn >= OK) at = both(Math.min(sIn, SMAX));
    else if (sName >= OK) { at = [put("NAME", name, tName, Math.min(sName, SMAX), 25), put("VALUE", value, below, OUT, 21)]; chicas.push(name); }
    else { at = [put("NAME", name, above, OUT, 25), put("VALUE", value, below, OUT, 21)]; chicas.push(name + "*"); }
  }
  n++;
  const head = (a1 || a2).replace(/\s*smashed="yes"/, "");
  return `<element ${head} smashed="yes">\n${at.join("\n")}\n</element>`;
});
fs.writeFileSync(file, brd, "utf8");
console.log(`OK: nombre y valor dentro del dibujo en ${n} piezas de la placa` + (chicas.length ? ` (valor pegado afuera por falta de espacio en: ${chicas.join(", ")}; * = nombre tambien afuera)` : ""));
