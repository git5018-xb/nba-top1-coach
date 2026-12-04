// 本地开发服务器：node tools/server.js [端口]  —— 静态文件 + 录制工具保存接口（仅限本机）
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), port = +process.argv[2] || 8765;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webm': 'video/webm', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8' };
http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST' && u.startsWith('/__save/')) {
    const name = path.basename(u.slice(8)); const dir = name.endsWith('.png') ? 'icons' : 'video';
    const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => {
      fs.writeFileSync(path.join(root, dir, name), Buffer.concat(chunks)); res.end('saved ' + name); console.log('saved', dir + '/' + name);
    }); return;
  }
  let f = path.join(root, u === '/' ? 'index.html' : u);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const st = fs.statSync(f), type = types[path.extname(f)] || 'application/octet-stream';
  const range = req.headers.range;
  if (range) { // 视频拖动需要 Range 支持
    const [s, e] = range.replace('bytes=', '').split('-'); const start = +s, end = e ? +e : st.size - 1;
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 });
    return fs.createReadStream(f, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(res);
}).listen(port, '127.0.0.1', () => console.log('NBA顶级1教练app: http://localhost:' + port));
