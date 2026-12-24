import {files} from './files.mjs';
import vault from '../frontend/files.js?raw';
import motion from '../frontend/motion.js?raw';
import media from '../frontend/media.js?raw';
import photos from '../frontend/photos.js?raw';
import html from '../frontend/index.html?raw';
import css from '../frontend/sales.css?raw';
import sales from '../frontend/sales.js?raw';
import studio from '../frontend/studio.js?raw';
import sync from '../frontend/cloud.js?raw';
import {workspace} from './storage.mjs';
const assets = new Map([
 ['/motion.js',[motion,'text/javascript']],
 ['/files.js',[vault,'text/javascript']],['/media.js',[photos+'\n'+media,'text/javascript']],
 ['/',[html,'text/html']],['/index.html',[html,'text/html']],['/sales.css',[css,'text/css']],
 ['/sales.js',[sales,'text/javascript']],['/studio.js',[studio,'text/javascript']],['/cloud.js',[sync,'text/javascript']]
]);
export default {
 async fetch(request:Request,env:Cloudflare.Env){
  const path=new URL(request.url).pathname;
  if(path==='/api/products')return files(request,env);
  if(path==='/api/workspace')return workspace(request,env.DB);
  const file=assets.get(path);
  if(!file)return new Response('Not found',{status:404});
  return new Response(file[0],{headers:{'Content-Type':file[1]+'; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
 }
};
