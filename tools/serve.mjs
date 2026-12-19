import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const media = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8',
  js:'text/javascript; charset=utf-8', webp:'image/webp', png:'image/png' };
const allowed = /^\/(?:index\.html|sdk\.js|css\/[a-z0-9_-]+\.css|js\/[a-z0-9_-]+\.js|assets\/[a-z0-9_]+\.(?:webp|png))$/;
const port = Number(process.env.PORT || 8080);

createServer(async (request, response) => {
  const path = request.url.split('?')[0] === '/' ? '/index.html' : request.url.split('?')[0];
  if (!allowed.test(path)) {
    response.writeHead(404).end();
    return;
  }
  const file = await readFile(new URL(path.slice(1), root)).catch(() => null);
  if (!file) {
    if (path === '/sdk.js') {
      response.writeHead(200, { 'Content-Type':media.js }).end();
      return;
    }
    response.writeHead(path.startsWith('/assets/') ? 204 : 404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type':media[path.split('.').at(-1)] });
  response.end(request.method === 'HEAD' ? undefined : file);
}).listen(port, '127.0.0.1', () => console.log('Holiday Home: http://127.0.0.1:' + port));
