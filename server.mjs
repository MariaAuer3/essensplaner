import http from 'node:http';
import fs from 'node:fs';
import zlib from 'node:zlib';
const R = '/tmp/srv';
fs.mkdirSync(R, { recursive: true });
const B = 'https://api.github.com/repos/MariaAuer3/essensplaner/contents/';
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon.svg', 'fredoka-600.woff2', 'fredoka-700.woff2', 'nunito-600.woff2', 'nunito-800.woff2']) { const x = await fetch(B + f + '?ref=main', { headers: { Accept: 'application/vnd.github.raw', 'User-Agent': 'essensplaner' } }); if (!x.ok) throw new Error('Laden fehlgeschlagen: ' + f); fs.writeFileSync(R + '/' + f, Buffer.from(await x.arrayBuffer())); }
function crc(b) { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; }
function chunk(t, d) { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }
function icon(s) {
  const px = Buffer.alloc(s * (s * 3 + 1));
  const rect = (x0, y0, x1, y1, c) => { for (let y = Math.floor(y0 * s); y < y1 * s; y++) for (let x = Math.floor(x0 * s); x < x1 * s; x++) { const o = y * (s * 3 + 1) + 1 + x * 3; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; } };
  rect(0, 0, 1, 1, [181, 72, 44]);
  rect(0.2, 0.26, 0.8, 0.8, [251, 247, 242]);
  rect(0.2, 0.26, 0.8, 0.42, [242, 222, 155]);
  [[246, 184, 163], [169, 200, 240], [168, 221, 190]].forEach((c, i) => rect(0.28 + i * 0.2, 0.5, 0.42 + i * 0.2, 0.64, c));
  const h = Buffer.alloc(13); h.writeUInt32BE(s, 0); h.writeUInt32BE(s, 4); h[8] = 8; h[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(px)), chunk('IEND', Buffer.alloc(0))]);
}
fs.writeFileSync(R + '/robots.txt', 'User-agent: *\nDisallow: /\n');
const H = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; manifest-src 'self'; worker-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cross-Origin-Opener-Policy': 'same-origin'
};
const T = { txt: 'text/plain; charset=utf-8', html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', webmanifest: 'application/manifest+json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
http.createServer((q, r) => {
  let p = q.url.split('?')[0];
  if (p === '/') p = '/index.html';
  const f = R + p;
  if (q.method !== 'GET' && q.method !== 'HEAD') { r.writeHead(405, H); r.end(); return; }
  if (!/^\/[a-z0-9.-]+$/.test(p) || !fs.existsSync(f)) { r.writeHead(404, H); r.end('nicht gefunden'); return; }
  r.writeHead(200, { ...H, 'Content-Type': T[p.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(f).pipe(r);
}).listen(8080, () => console.log('Essensplaner läuft'));
