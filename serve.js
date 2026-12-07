// Servidor local simples para a prévia: node serve.js  ->  http://localhost:8765
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname, port = Number(process.env.PORT) || 8765;
const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.jpg':'image/jpeg', '.png':'image/png', '.glb':'model/gltf-binary', '.json':'application/json' };
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/salvar-medidas') {    // "Montar palco": keep the last measures the user applied
    let body = ''; req.on('data', c => { body += c; if (body.length > 1e4) req.destroy(); });
    return req.on('end', () => {
      try {
        const { id, medidas } = JSON.parse(body);
        const ok = v => typeof v === 'number' && v >= 0.05 && v <= 30;
        if (!medidas || !ok(medidas.largura) || !ok(medidas.altura) || !ok(medidas.profundidade)) throw new Error('medidas inválidas');
        const file = path.join(root, 'data', 'biblioteca.json'), lib = JSON.parse(fs.readFileSync(file, 'utf8'));
        const e = lib.find(x => x.id === id); if (!e) throw new Error('item não encontrado');
        if (!e.medidasOriginais) e.medidasOriginais = { ...e.medidas };
        e.medidas = { largura: medidas.largura, profundidade: medidas.profundidade, altura: medidas.altura };
        fs.writeFileSync(file, JSON.stringify(lib, null, 2) + String.fromCharCode(10));
        res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}');
      } catch (err) { res.writeHead(400); res.end(String(err.message)); }
    });
  }
  if (req.method === 'POST' && req.url.startsWith('/snap/')) {   // dev only: save a canvas frame as PNG
    const name = req.url.slice(6).replace(/[^a-z0-9_-]/gi, '') + '.png';
    let body = ''; req.on('data', c => body += c);
    return req.on('end', () => {
      fs.mkdirSync(path.join(root, 'model_src', 'snaps'), { recursive: true });
      fs.writeFileSync(path.join(root, 'model_src', 'snaps', name), Buffer.from(body.split(',')[1], 'base64'));
      res.end('ok');
    });
  }
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });  // always serve the latest version
    res.end(data);
  });
}).listen(port, () => console.log('LP Igreja em http://localhost:' + port));
