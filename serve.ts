// Tiny static server for the deal finder: serves app/ at its root on
// localhost. Node standard library only; no build step, no dependencies.
// Usage: node serve.ts [--port 8080]

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP_DIR = resolve(join(fileURLToPath(new URL('.', import.meta.url)), 'app'));

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function portFromArgs() {
  const at = process.argv.indexOf('--port');
  const raw = at >= 0 ? Number(process.argv[at + 1]) : 8080;
  return Number.isFinite(raw) && raw > 0 ? raw : 8080;
}

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
    const rel = normalize(path === '/' ? 'index.html' : path.replace(/^\/+/, ''));
    const file = join(APP_DIR, rel);
    if (!file.startsWith(APP_DIR)) {
      res.writeHead(403); res.end('forbidden'); return;
    }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('not found');
  }
});

const port = portFromArgs();
server.listen(port, '127.0.0.1', () => {
  console.log('Deal Beacon melayani app/ di http://localhost:' + port);
});
