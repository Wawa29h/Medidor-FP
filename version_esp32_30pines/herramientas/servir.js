// Servidor local para ver MedidorFP_3D.html en el navegador: node servir.js  ->  http://localhost:8137/MedidorFP_3D.html
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const TIPOS = { ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".pdf": "application/pdf", ".js": "text/javascript" };
http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split("?")[0]) === "/" ? "MedidorFP_3D.html" : decodeURIComponent(req.url.split("?")[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("no existe"); }
  res.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
}).listen(8137, () => console.log("listo en http://localhost:8137/"));
