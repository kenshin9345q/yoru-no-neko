import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const host = '127.0.0.1';
const port = Number(process.env.PORT) || 8793;
const mounts = [
  ['/rig/', fileURLToPath(new URL('./proto2d/public/', import.meta.url))],
  ['/night/', fileURLToPath(new URL('./proto_loop/public/', import.meta.url))],
];
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${host}`).pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }

  if (pathname === '/' || pathname === '/rig' || pathname === '/night') {
    res.writeHead(302, { Location: pathname === '/night' ? '/night/' : '/rig/' }).end();
    return;
  }

  const mount = mounts.find(([prefix]) => pathname.startsWith(prefix));
  if (!mount) {
    res.writeHead(404).end();
    return;
  }

  const [prefix, directory] = mount;
  const root = resolve(directory);
  const file = resolve(root, pathname.slice(prefix.length) || 'index.html');
  if (!file.startsWith(root + sep)) {
    res.writeHead(404).end();
    return;
  }

  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, host, () => console.log(`Yoru no Neko: http://${host}:${port}/`));
