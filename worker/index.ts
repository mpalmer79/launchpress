import {files} from './files.mjs';
import {photos as photoFiles} from './photos.mjs';
import {page} from './page';
import app from '../frontend/app.js?raw';
import vault from '../frontend/files.js?raw';
import music from '../frontend/music.js?raw';
import motion from '../frontend/motion.js?raw';
import media from '../frontend/media.js?raw';
import photos from '../frontend/photos.js?raw';
import html from '../frontend/index.html?raw';
import css from '../frontend/sales.css?raw';
import sales from '../frontend/sales.js?raw';
import studio from '../frontend/studio.js?raw';
import sync from '../frontend/cloud.js?raw';
import writer from '../frontend/writer.js?raw';
import fonts from '../frontend/fonts.js?raw';
import trades from '../frontend/trades.js?raw';
import design from '../frontend/design.js?raw';
import drawings from '../frontend/drawings.js?raw';
import templates from '../frontend/templates.js?raw';
import ads from '../frontend/ads.js?raw';
import store from '../frontend/store.js?raw';
import shell from '../frontend/shell.js?raw';
import confirm from '../frontend/confirm.js?raw';
import stories from '../frontend/stories.js?raw';
import tryout from '../frontend/tryout.js?raw';
import board from '../frontend/board.js?raw';
import print from '../frontend/print.js?raw';
import scenes from '../frontend/scenes.js?raw';
import season from '../frontend/season.js?raw';
import week from '../frontend/week.js?raw';
import reels from '../frontend/reels.js?raw';
import basket from '../frontend/basket.js?raw';
import extras from '../frontend/extras.js?raw';
import catalog from '../frontend/catalog.js?raw';
import insight from '../frontend/insight.js?raw';
import brief from '../frontend/brief.js?raw';
import retouch from '../frontend/retouch.js?raw';
import words from '../frontend/words.js?raw';
import sale from '../frontend/sale.js?raw';
import tongues from '../frontend/tongues.js?raw';
import passkey from '../frontend/passkey.js?raw';
import billing from '../frontend/billing.js?raw';
import presets from '../frontend/presets.js?raw';
import products from '../frontend/products.js?raw';
import readiness from '../frontend/readiness.js?raw';
import wizard from '../frontend/wizard.js?raw';
import knowledge from '../frontend/knowledge.js?raw';
import advisor from '../frontend/advisor.js?raw';
import assistant from '../frontend/assistant.js?raw';
import sums from '../frontend/sums.js?raw';
import handbook from '../frontend/handbook.js?raw';
import compose from '../frontend/compose.js?raw';
import talk from '../frontend/talk.js?raw';
import home from '../frontend/home.js?raw';
import {workspace} from './storage.mjs';
const assets = new Map([
 ['/knowledge.js',[knowledge,'text/javascript']],['/advisor.js',[advisor,'text/javascript']],['/assistant.js',[assistant,'text/javascript']],['/sums.js',[sums,'text/javascript']],['/handbook.js',[handbook,'text/javascript']],['/compose.js',[compose,'text/javascript']],['/talk.js',[talk,'text/javascript']],
 ['/presets.js',[presets,'text/javascript']],['/products.js',[products,'text/javascript']],['/readiness.js',[readiness,'text/javascript']],['/wizard.js',[wizard,'text/javascript']],['/home.js',[home,'text/javascript']],
 ['/app.js',[app,'text/javascript']],['/music.js',[music,'text/javascript']],['/motion.js',[motion,'text/javascript']],
 ['/files.js',[vault,'text/javascript']],['/media.js',[media,'text/javascript']],['/photos.js',[photos,'text/javascript']],
 ['/',[html,'text/html']],['/index.html',[html,'text/html']],['/sales.css',[css,'text/css']],
 ['/sales.js',[sales,'text/javascript']],['/studio.js',[studio,'text/javascript']],['/cloud.js',[sync,'text/javascript']],
 ['/writer.js',[writer,'text/javascript']],['/fonts.js',[fonts,'text/javascript']],['/trades.js',[trades,'text/javascript']],['/design.js',[design,'text/javascript']],['/drawings.js',[drawings,'text/javascript']],
 ['/templates.js',[templates,'text/javascript']],['/ads.js',[ads,'text/javascript']],['/store.js',[store,'text/javascript']],['/shell.js',[shell,'text/javascript']],['/confirm.js',[confirm,'text/javascript']],['/catalog.js',[catalog,'text/javascript']],['/insight.js',[insight,'text/javascript']],['/brief.js',[brief,'text/javascript']],['/stories.js',[stories,'text/javascript']],['/tryout.js',[tryout,'text/javascript']],['/board.js',[board,'text/javascript']],['/print.js',[print,'text/javascript']],['/scenes.js',[scenes,'text/javascript']],['/season.js',[season,'text/javascript']],['/words.js',[words,'text/javascript']],['/sale.js',[sale,'text/javascript']],['/tongues.js',[tongues,'text/javascript']],['/passkey.js',[passkey,'text/javascript']],['/billing.js',[billing,'text/javascript']],['/retouch.js',[retouch,'text/javascript']],['/basket.js',[basket,'text/javascript']],['/extras.js',[extras,'text/javascript']],['/week.js',[week,'text/javascript']],['/reels.js',[reels,'text/javascript']]
]);
const etags=new Map<string,string>();
// FNV-1a over the file text. Used only to detect changed assets, never for security.
function etag(path:string,body:string){
 let tag=etags.get(path);
 if(!tag){
  let hash=2166136261;
  for(let i=0;i<body.length;i++)hash=Math.imul(hash^body.charCodeAt(i),16777619);
  tag='"'+(hash>>>0).toString(16)+'-'+body.length.toString(16)+'"';etags.set(path,tag)
 }
 return tag
}
const worker={
 async fetch(request:Request,env:Cloudflare.Env){
  const path=new URL(request.url).pathname;
  if(path==='/api/products')return files(request,env);
  if(path==='/api/workspace')return workspace(request,env.DB,env.BUCKET);
  if(path==='/api/photos')return photoFiles(request,env.BUCKET,env);
  const file=assets.get(path);
  if(!file)return new Response('Not found',{status:404});
  const [body,type]=file;
  const headers:Record<string,string>={'Content-Type':type+'; charset=utf-8','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
  if(type==='text/html')return page(request,body);
  // Browsers keep the asset but check it on every load, so deploys show up at once.
  const tag=etag(path,body);
  headers.ETag=tag;headers['Cache-Control']='private, no-cache';
  const known=(request.headers.get('If-None-Match')||'').split(',').map(v=>v.trim().replace(/^W\//,''));
  return known.includes(tag)?new Response(null,{status:304,headers}):new Response(body,{headers});
 }
};
export default worker;
