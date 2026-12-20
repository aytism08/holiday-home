import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const media = { html:'text/html; charset=utf-8', css:'text/css; charset=utf-8',
  js:'text/javascript; charset=utf-8', webp:'image/webp', png:'image/png', mp3:'audio/mpeg' };
const allowed = /^\/(?:index\.html|sdk\.js|css\/[a-z0-9_-]+\.css|js\/[a-z0-9_-]+\.js|assets\/[a-z0-9_]+\.(?:webp|png|mp3))$/;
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
  const extension=path.split('.').at(-1);
  const headers={ 'Content-Type':media[extension], 'Content-Length':file.length };
  let body=file;
  let status=200;
  if(extension==='mp3'){
    headers['Accept-Ranges']='bytes';
    const range=/^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? '');
    if(range && (range[1] || range[2])){
      const start=range[1]?Number(range[1]):Math.max(0,file.length-Number(range[2]));
      const end=range[1] && range[2]?Math.min(file.length-1,Number(range[2])):file.length-1;
      if(start>end){
        response.writeHead(416, { 'Content-Range':`bytes */${file.length}` }).end();
        return;
      }
      status=206;
      body=file.subarray(start,end+1);
      headers['Content-Length']=body.length;
      headers['Content-Range']=`bytes ${start}-${end}/${file.length}`;
    }
  }
  response.writeHead(status,headers);
  response.end(request.method === 'HEAD' ? undefined : body);
}).listen(port, '127.0.0.1', () => console.log('Holiday Home: http://127.0.0.1:' + port));
