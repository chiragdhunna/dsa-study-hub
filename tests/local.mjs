import http from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { memory } from './memory.js';

process.env.LOCAL_TEST = 'yes';
const {createService,handler} = await import('../lib/service.js');
const handle = handler(createService(memory(), {
  ADMIN_EMAIL: 'admin@example.test',
  ADMIN_SETUP_CODE: process.env.TEST_SETUP || randomBytes(32).toString('hex'),
  SESSION_KEY: randomBytes(32).toString('hex'),
  LOCAL_TEST: 'yes'
}));
const mime = {'.js':'text/javascript', '.html':'text/html', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml'};
const server = http.createServer(async (req,res)=>{
  try {
    const url = new URL(req.url,'http://127.0.0.1');
    if (url.pathname === '/api/study') {
      let data = '';
      for await (const part of req) {
        data += part;
        if(data.length > 32000) {res.writeHead(413).end();return}
      }
      req.body = data ? JSON.parse(data) : null;
      req.query = Object.fromEntries(url.searchParams);
      await handle(req,res);
      return;
    }
    const file = url.pathname==='/'?'/index.html':url.pathname;
    if (!/^\/(?:(?:problems|interview)\/)?[a-z0-9-]+\.(?:html|css|js|json|svg)$/.test(file)) throw Error('missing');
    const content = await readFile(new URL('../public'+file,import.meta.url));
    res.writeHead(200, {'Content-Type':mime[extname(file)]+'; charset=utf-8'}).end(content);
  } catch {res.writeHead(404).end()}
});
server.listen(Number(process.env.PORT || 3000),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port));
