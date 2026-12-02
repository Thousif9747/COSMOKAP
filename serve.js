const http = require('http');
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'frontend', 'dist');
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
http.createServer((req, res) => {
  let u = req.url.split('?')[0];
  if (u === '/') u = '/index.html';
  const fp = path.join(dir, u);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    const s = path.join(dir, 'index.html');
    res.writeHead(200, { 'Content-Type': 'text/html' });
    fs.createReadStream(s).pipe(res);
    return;
  }
  const ext = path.extname(fp);
  res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
}).listen(3000, () => console.log('Frontend live on http://localhost:3000'));
