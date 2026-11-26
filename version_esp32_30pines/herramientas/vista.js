// Vista rapida de la placa (cobre + serigrafia + puentes) -> ../MedidorFP_vista.svg  (node vista.js [placa.brd] [salida.svg])
const fs = require("fs"), path = require("path");
const file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, "..", "MedidorFP.brd");
const out = process.argv[3] ? path.resolve(process.argv[3]) : path.join(__dirname, "..", "MedidorFP_vista.svg");
const brd = fs.readFileSync(file, "utf8");
const A = (t) => Object.fromEntries([...t.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const ROT = (p, r) => ({ 0: [p[0], p[1]], 90: [-p[1], p[0]], 180: [-p[0], -p[1]], 270: [p[1], -p[0]] })[r];
const BW = +brd.match(/x2="([0-9.]+)" y2="0" width="0" layer="20"/)[1], BH = +brd.match(/x2="0" y2="([0-9.]+)" width="0" layer="20"/)[1];
const S = 8, X = (x) => (x * S).toFixed(1), Y = (y) => ((BH - y) * S).toFixed(1);
const HV = new Set(["L_IN", "FASE", "NEUTRO"]);
const col = (n) => (HV.has(n) ? "#d33" : n === "GND" ? "#2a7" : n === "5V" ? "#e80" : n === "3V3" ? "#c5c" : /SENSE|RAW/.test(n) ? "#06c" : "#b8860b");
const PK = {};
for (const m of brd.matchAll(/<package name="([^"]+)">([\s\S]*?)<\/package>/g)) PK[m[1]] = m[2];
const NET = {};
let svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${BW * S}" height="${BH * S}" viewBox="0 0 ${BW * S} ${BH * S}"><rect width="100%" height="100%" fill="#f4efe2"/>`];
const sigs = [...brd.matchAll(/<signal name="([^"]+)"[^>]*>([\s\S]*?)<\/signal>/g)];
for (const s of sigs) for (const c of s[2].matchAll(/<contactref element="([^"]+)" pad="([^"]+)"\/>/g)) NET[c[1] + "." + c[2]] = s[1];
for (const s of sigs) for (const w of s[2].matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]);
  svg.push(`<line x1="${X(+a.x1)}" y1="${Y(+a.y1)}" x2="${X(+a.x2)}" y2="${Y(+a.y2)}" stroke="${col(s[1])}" stroke-width="${(+a.width * S).toFixed(1)}" stroke-linecap="round" opacity="0.85"/>`); }
for (const w of brd.matchAll(/<wire ([^>]*layer="46"[^>]*)\/>/g)) { const a = A(w[1]);
  svg.push(`<line x1="${X(+a.x1)}" y1="${Y(+a.y1)}" x2="${X(+a.x2)}" y2="${Y(+a.y2)}" stroke="#555" stroke-width="${(+a.width * S).toFixed(1)}" stroke-dasharray="6 4"/>`); }
for (const h of brd.matchAll(/<hole ([^>]*)\/>/g)) { const a = A(h[1]); svg.push(`<circle cx="${X(+a.x)}" cy="${Y(+a.y)}" r="${(+a.drill / 2 * S).toFixed(1)}" fill="#fff" stroke="#000"/>`); }
for (const m of brd.matchAll(/<element ([^>]*?)\/?>/g)) {
  const e = A(m[1]), body = PK[e.package] || "", r = +(e.rot || "R0").slice(1), T = (x, y) => { const [u, v] = ROT([x, y], r); return [+e.x + u, +e.y + v]; };
  const jp = e.name.startsWith("JP");
  for (const w of body.matchAll(/<wire ([^>]*)\/>/g)) { const a = A(w[1]); if (a.layer !== "21") continue; const p = T(+a.x1, +a.y1), q = T(+a.x2, +a.y2);
    svg.push(`<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="${jp ? "#d0f" : "#333"}" stroke-width="${jp ? 3 : 1}"/>`); }
  for (const c of body.matchAll(/<circle ([^>]*)\/>/g)) { const a = A(c[1]); const p = T(+a.x, +a.y); svg.push(`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${(+a.radius * S).toFixed(1)}" fill="none" stroke="#333"/>`); }
  for (const p of body.matchAll(/<pad ([^>]*)\/>/g)) { const a = A(p[1]), q = T(+a.x, +a.y), n = NET[e.name + "." + a.name];
    svg.push(`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${(+a.diameter / 2 * S).toFixed(1)}" fill="${n ? col(n) : "#999"}"/><circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${(+a.drill / 2 * S).toFixed(1)}" fill="#fff"/>`); }
  const c = T(0, 0);
  if (!jp) svg.push(`<text x="${X(c[0])}" y="${Y(c[1])}" font-size="13" font-family="Arial" font-weight="bold" fill="#000" text-anchor="middle">${e.name}</text>`);
  else svg.push(`<text x="${X(c[0])}" y="${Y(c[1]) - 4}" font-size="11" font-family="Arial" fill="#a0c" text-anchor="middle">${e.name}</text>`);
}
svg.push("</svg>");
fs.writeFileSync(out, svg.join("\n"));
console.log("OK -> " + path.basename(out));
