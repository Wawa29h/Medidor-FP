// Servidor local del medidor: node servir.js  ->  http://localhost:8137/ (dashboard) y /MedidorFP_3D.html
// API para el dashboard (lee ..\datos\serie.log, que escribe leer_serie.ps1):
//   GET  /api/datos?desde=N   lecturas nuevas (N = ultimo numero recibido)
//   GET  /api/ajustes         ultimos ajustes que reporto el ESP32 (vcal, ical, fase, fpobj, paso) y el ultimo barrido de fase
//   POST /api/cmd?c=texto     manda un comando al ESP32 (fase N, vcal X, ical X, fpobj X, paso X, sim N, simh X, barrido, info)
//   GET  /api/toma            estado de la toma (grabando o no, lecturas, promedios)
//   POST /api/toma?accion=iniciar|detener   al detener guarda ..\datos\toma_AAAAMMDD_HHMMSS.csv
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const DATOS = path.join(root, "datos"), LOG = path.join(DATOS, "serie.log"), CMD = path.join(DATOS, "cmd.txt");
const TIPOS = { ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".js": "text/javascript", ".csv": "text/csv; charset=utf-8", ".json": "application/json" };
const CAMPOS = ["V", "I", "P", "S", "Q", "FP", "phi", "C_nec", "pasos", "fase", "sim"];   // sim = bobinas simuladas

// lee el log: lecturas completas, estado del lector, ultimos ajustes y ultimo barrido
let cache = { size: -1, filas: [], estado: "", ajustes: null, barrido: null };
function leer() {
  if (!fs.existsSync(LOG)) return cache;
  const st = fs.statSync(LOG);
  if (st.size === cache.size) return cache;
  const filas = []; let estado = "", ajustes = null, barrido = null;
  for (const linea of fs.readFileSync(LOG, "utf8").split("\n")) {
    const k = linea.indexOf(";"); if (k < 0) continue;
    const t = linea.slice(0, k), s = linea.slice(k + 1).trim();
    if (s.startsWith("#AJUSTES")) {
      const m = s.match(/vcal=([-\d.]+) ical=([-\d.]+) fase=(-?\d+)(?: fpobj=([\d.]+) paso=([\d.]+))?(?: sim=(\d+) simh=([\d.]+))?/);
      // fpobj, paso, sim y simh solo los manda el programa del 28-nov; con el anterior quedan en null
      const n = (x) => (x ? +x : null);
      if (m) ajustes = { t, vcal: +m[1], ical: +m[2], fase: +m[3], fpobj: n(m[4]), paso: n(m[5]), sim: n(m[6]), simh: n(m[7]) };
      continue;
    }
    if (s.startsWith("#BARRIDO")) {
      const m = s.match(/dt_us=([\d.]+) n=(\d+)/), puntos = [];
      for (const p of s.matchAll(/ (-?\d+):(-?[\d.]+)/g)) puntos.push([+p[1], +p[2]]);
      if (m) barrido = { t, dt_us: +m[1], n: +m[2], puntos };
      continue;
    }
    if (/^#(conectado|error|enviado)/.test(s)) { estado = s.slice(1); continue; }
    const m = s.match(/^V=([\d.]+) V\s+I=([\d.]+) A\s+P=([-\d.]+) W\s+S=([\d.]+) VA\s+Q=([-\d.]+) VAR\s+FP=([-\d.]+)\s+phi=([-\d.]+)(?:\s+C_nec=([-\d.]+) uF\s+pasos=(\d+))?(?:\s+fase=(-?\d+))?(?:\s+sim=(\d+))?/);
    if (!m) continue;
    const r = { n: filas.length + 1, t };
    CAMPOS.forEach((c, i) => { if (m[i + 1] !== undefined) r[c] = +m[i + 1]; });
    filas.push(r);
  }
  cache = { size: st.size, filas, estado, ajustes, barrido };
  return cache;
}

let toma = null; // {inicio: n, t0}
const resumen = (filas) => {
  const o = { lecturas: filas.length };
  for (const c of ["V", "I", "P", "S", "Q", "FP", "phi", "C_nec"]) {
    const v = filas.map((f) => f[c]).filter((x) => x !== undefined);
    if (v.length) o[c] = { prom: v.reduce((a, b) => a + b, 0) / v.length, min: Math.min(...v), max: Math.max(...v) };
  }
  return o;
};
const json = (res, obj) => { res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); };
const PERMITIDO = /^(fase -?\d{1,3}|vcal \d{1,2}(\.\d{1,6})?|ical \d{1,2}(\.\d{1,6})?|fpobj (0\.\d{1,3}|1(\.0{1,3})?)|paso \d{1,3}(\.\d{1,3})?|sim [0-4]|simh \d{1,2}(\.\d{1,3})?|crudo|barrido|info)$/;

http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost");
  if (u.pathname === "/api/datos") {
    const { filas, estado } = leer(), desde = +(u.searchParams.get("desde") || 0);
    const ult = filas[filas.length - 1];
    return json(res, { estado, total: filas.length, ultimaHora: ult ? ult.t : null, filas: filas.filter((f) => f.n > desde).slice(-300),
      toma: toma ? { desde: toma.inicio, t0: toma.t0, lecturas: filas.length - toma.inicio } : null });
  }
  if (u.pathname === "/api/ajustes") { const { ajustes, barrido } = leer(); return json(res, { ajustes, barrido }); }
  if (u.pathname === "/api/cmd" && req.method === "POST") {
    const c = (u.searchParams.get("c") || "").trim();
    if (!PERMITIDO.test(c)) return json(res, { ok: false, error: "comando no valido: " + c });
    fs.appendFileSync(CMD, c + "\n", "ascii");
    return json(res, { ok: true, enviado: c });
  }
  if (u.pathname === "/api/toma") {
    const { filas } = leer(), accion = u.searchParams.get("accion");
    if (req.method === "POST" && accion === "iniciar") { toma = { inicio: filas.length, t0: new Date().toISOString() }; return json(res, { ok: true, toma }); }
    if (req.method === "POST" && accion === "detener" && toma) {
      const parte = filas.slice(toma.inicio), hora = new Date(), p2 = (x) => String(x).padStart(2, "0");
      const nombre = `toma_${hora.getFullYear()}${p2(hora.getMonth() + 1)}${p2(hora.getDate())}_${p2(hora.getHours())}${p2(hora.getMinutes())}${p2(hora.getSeconds())}.csv`;
      const csv = ["hora," + CAMPOS.join(","), ...parte.map((f) => [f.t, ...CAMPOS.map((c) => f[c] ?? "")].join(","))].join("\n");
      fs.writeFileSync(path.join(DATOS, nombre), csv, "utf8");
      const r = { ok: true, archivo: "datos/" + nombre, ...resumen(parte), inicio: toma.t0, fin: hora.toISOString() };
      fs.writeFileSync(path.join(DATOS, "ultima_toma.json"), JSON.stringify(r, null, 1), "utf8");
      toma = null; return json(res, r);
    }
    return json(res, { grabando: !!toma, toma, ...(toma ? resumen(filas.slice(toma.inicio)) : {}) });
  }
  const rel = decodeURIComponent(u.pathname) === "/" ? "dashboard.html" : decodeURIComponent(u.pathname);
  const f = path.join(root, rel);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no existe"); }
  res.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); fs.createReadStream(f).pipe(res);
}).listen(8137, () => console.log("listo en http://localhost:8137/"));
