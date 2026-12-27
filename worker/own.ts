// The entry for a site of your own. OpenAI Sites uses worker/index.ts, which trusts the owner header Sites sets.
// Here nobody sets it for us, so every request goes through the passkey sign-in first. Built by scripts/own-site.mjs.
// Scripts and styles are static assets that Cloudflare serves for free, so only the page and the API reach this code.
import html from '../frontend/index.html?raw';
import {files} from './files.mjs';
import {guard,tidy} from './passkeys.mjs';
import {page} from './page';
import {photos} from './photos.mjs';
import {workspace} from './storage.mjs';
async function app(request:Request,env:Cloudflare.Env){
 const path=new URL(request.url).pathname;
 if(path==='/api/products')return files(request,env);
 if(path==='/api/workspace')return workspace(request,env.DB,env.BUCKET,env);
 if(path==='/api/photos')return photos(request,env.BUCKET,env);
 if(!['/','/index.html'].includes(path))return new Response('Not found',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'}});
 return ['GET','HEAD'].includes(request.method)?page(request,html):new Response(null,{status:405,headers:{Allow:'GET, HEAD'}})
}
const own={
 fetch:(request:Request,env:Cloudflare.Env)=>guard(request,env,app),
 // Once an hour, where own-site.json asks for it.
 scheduled:(_:unknown,env:Cloudflare.Env)=>tidy(env)
};
export default own;
