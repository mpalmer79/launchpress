// Makes the three example shops in public/showcase with the real page builder. Run it after changing a design or scripts/showcase.
//   npm run showcase          the pages
//   npm run showcase pictures the pages, and the pictures of them on the first page (needs Chromium)
/* global adModel,defaults,drawStudio,readyModel */
import {readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {browser} from '../tests/browser.mjs';
import {covers,credits,shops} from './showcase/shops.mjs';
import {drawCovers} from './showcase/covers.mjs';
export {covers,credits,shops};
const root=new URL('../',import.meta.url),folder=new URL('public/showcase/',root);
const picture=x=>'data:image/webp;base64,'+readFileSync(new URL('scripts/showcase/'+x+'.webp',root)).toString('base64');
// A page of its own, with nothing to reach: no network, no storage of this site, no email to an invented shop.
const policy="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
// Copied into the page with toString(). It must not use outside variables.
function guardLinks(){
 const note=document.getElementById('exampleNote');let clock;
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.getAttribute('href').startsWith('#'))return;e.preventDefault();note.textContent='This is an example, so nothing is sent. In your own shop this opens an email with the order already written.';clearTimeout(clock);clock=setTimeout(()=>{note.textContent=''},6000)},true);
}
function closeOnEscape(){document.addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window&&!document.querySelector('dialog[open]'))parent.postMessage('launchpress-example-close','*')})}
// Four ads for each shop: name, size in the editor, layout, and the width it is saved at.
const ads=[['story',2,'split',540],['portrait',1,'range',720],['square',0,'photo',720],['wide',3,'headline',1080]];
// The shop as a saved project, with its photos inside.
export function projectOf(shop){
 const shots=Object.keys(shop.shots);
 return {...shop.d,...Object.fromEntries(['picture','pictureB','pictureC'].map((k,i)=>[k,picture(shop.photos[i])])),...Object.fromEntries(shots.map((x,i)=>['shot'+'ABCDEFGH'[i],picture(x)])),shotNames:Object.values(shop.shots).join('\n')}
}
// What "Use This Template" opens: the same project, without the address of a shop that does not exist. The people who
// took its photos are named on the page, because the license asks for it, until the seller uses photos of their own.
const copyOf=(shop,taken)=>({...projectOf(shop),example:shop.brand,email:'',question:'',answer:'',...(taken.length?{questionC:'Who took the photos?',answerC:'Some photos are from Flickr, cropped or recolored, by '+[...new Set(taken.map(x=>credits[x][1]))].join(', ')+'. License: CC BY 2.0, creativecommons.org/licenses/by/2.0'}:{})});
const swap=(text,from,to)=>{if(text.split(from).length!==2)throw Error('The page has changed: '+from);return text.replace(from,()=>to)};
const safe='<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name=robots content=noindex>';
export function examplePages(){
 const {run}=browser();
 return shops.flatMap(shop=>{
 const used=[...new Set([...shop.photos,...Object.keys(shop.shots).flatMap(x=>covers[x]||x)])],taken=used.filter(x=>credits[x]),d=projectOf(shop),project='{...defaults,...'+JSON.stringify(d)+'}';
 const html=run('page('+project+')'),bar='<p class=exampleBar><b>Example shop.</b> '+shop.d.brand.replace('&','&amp;')+' and its owner are fictional. Nothing here is for sale.</p><p id=exampleNote role=status></p>';
 const css='<style>.exampleBar{margin:0;padding:9px 16px;background:#17152b;color:#fff;font:14px/1.4 system-ui,sans-serif;text-align:center}#exampleNote{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99;margin:0;width:max-content;max-width:min(460px,calc(100vw - 32px));padding:14px 18px;border-radius:14px;background:#17152b;color:#fff;font:16px/1.45 system-ui,sans-serif;box-shadow:0 14px 44px #0006}#exampleNote:empty{display:none}.exampleCredits{margin:0;padding:18px 6%;font:13px/1.5 system-ui,sans-serif;background:#17152b;color:#d9d6ea}</style>';
 const thanks='<p class=exampleCredits>Photos cropped or recolored, from Flickr by '+[...new Set(taken.map(x=>credits[x][1]))].join(', ')+', under CC BY 2.0. Sources are listed on the Launchpress first page.'+(taken.length<used.length?' Other photos by Launchpress.':'')+'</p>';
 let out=swap(html,'<meta charset=utf-8>',safe);
 out=swap(out,'</head>',css+'</head>');out=out.replace(/<body[^>]*>/,m=>m+bar);out=swap(out,'</body>',thanks+'<script>('+guardLinks+')();('+closeOnEscape+')()</script></body>');
 // The promo as the editor exports it, in the tall size. It starts when the visitor presses Play.
 let film=swap(run('studioMovie(adModel('+project+',1),'+project+')'),'<meta charset=utf-8>',safe);film=swap(film,'</script></html>',';('+closeOnEscape+')()</script></html>');
 return [[shop.file+'.html',out],[shop.file+'-promo.html',film],[shop.file+'.json',JSON.stringify(copyOf(shop,taken))]]
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv[2]==='pictures')await drawCovers(browser().run('fontCss(designs.Market.fonts)'));
 for(const [name,html] of examplePages()){writeFileSync(new URL(name,folder),html);console.log(name,Math.round(html.length/1000)+' KB')}
 if(process.argv[2]==='pictures'){
 const {chromium}=await import('playwright'),chrome=await chromium.launch(),{execFileSync}=await import('node:child_process');
 for(const shop of shops)for(const [size,width,height,wide] of [['wide',1280,860,1100],['phone',390,800,420]]){
 // The first page does not show these two.
 if(['nourish-kitchen-wide','bloom-and-wick-phone'].includes(shop.file+'-'+size))continue;
 const page=await chrome.newPage({viewport:{width,height},deviceScaleFactor:1.5,reducedMotion:'reduce'});await page.goto(new URL(shop.file+'.html',folder).href);await page.evaluate(()=>{document.querySelector('.exampleBar').remove();return document.fonts.ready});await page.waitForTimeout(500);
 const to=fileURLToPath(new URL(shop.file+'-'+size,folder));await page.screenshot({path:to+'.png'});await page.close();execFileSync('convert',[to+'.png','-resize',String(wide),'-quality','80',to+'.webp']);execFileSync('rm',[to+'.png'])}
 // The ads, drawn by the editor itself.
 const app=await chrome.newPage(),{previewFile}=await import('./preview-file.mjs'),file=join(tmpdir(),'launchpress-showcase.html');writeFileSync(file,previewFile(false));await app.goto(pathToFileURL(file).href);
 for(const shop of shops)for(const [size,format,scene,wide] of ads){
 const url=await app.evaluate(async([d,format,scene])=>{const m=adModel({...defaults,...d},format),images=await readyModel(m),c=document.createElement('canvas');c.width=m.w;c.height=m.h;drawStudio(c,m,images,scene);return c.toDataURL('image/png')},[projectOf(shop),format,scene]);
 const to=fileURLToPath(new URL(shop.file+'-ad-'+size,folder));writeFileSync(to+'.png',Buffer.from(url.split(',')[1],'base64'));execFileSync('convert',[to+'.png','-resize',String(wide),'-quality','80',to+'.webp']);rmSync(to+'.png')}
 rmSync(file);await chrome.close();
 for(const [name,...how] of [['evening'],['lake'],['herbs'],['smoothie'],['lunches'],...['boots','tent','lantern','map'].map(x=>[x,'-resize','220x220^','-gravity','center','-extent','220x220'])])execFileSync('convert',[fileURLToPath(new URL('scripts/showcase/'+name+'.webp',root)),...how,'-quality','70',fileURLToPath(new URL(name+(how.length?'-small':'')+'.webp',folder))])
 }
}
