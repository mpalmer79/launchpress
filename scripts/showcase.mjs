// Makes the three example shops in public/showcase with the real page builder. Run it after changing a design or scripts/showcase.
//   npm run showcase          the pages
//   npm run showcase pictures the pages, and the pictures of them on the first page (needs Chromium)
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {browser} from '../tests/browser.mjs';
import {credits,shops} from './showcase/shops.mjs';
export {credits,shops};
const root=new URL('../',import.meta.url),folder=new URL('public/showcase/',root);
const picture=x=>'data:image/webp;base64,'+readFileSync(new URL('scripts/showcase/'+x+'.webp',root)).toString('base64');
// A page of its own, with nothing to reach: no network, no storage of this site, no email to an invented shop.
const policy="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
// Copied into the page with toString(). It must not use outside variables.
function guardLinks(){
 const note=document.getElementById('exampleNote');let clock;
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||a.getAttribute('href').startsWith('#'))return;e.preventDefault();note.textContent='This is an example, so nothing is sent. In your own shop this opens an email with the order already written.';clearTimeout(clock);clock=setTimeout(()=>{note.textContent=''},6000)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&parent!==window)parent.postMessage('launchpress-example-close','*')})
}
export function examplePages(){
 const {run}=browser();
 return shops.map(shop=>{
 const shots=Object.keys(shop.shots),used=[...shop.photos,...shots],taken=used.filter(x=>credits[x]);
 const d={...shop.d,...Object.fromEntries(['picture','pictureB','pictureC'].map((k,i)=>[k,picture(shop.photos[i])])),...Object.fromEntries(shots.map((x,i)=>['shot'+'ABCDEF'[i],picture(x)])),shotNames:Object.values(shop.shots).join('\n')};
 const html=run('page({...defaults,...'+JSON.stringify(d)+'})'),bar='<p class=exampleBar><b>Example shop.</b> '+shop.d.brand.replace('&','&amp;')+' and its owner are fictional. Nothing here is for sale.</p><p id=exampleNote role=status></p>';
 const css='<style>.exampleBar{margin:0;padding:9px 16px;background:#17152b;color:#fff;font:14px/1.4 system-ui,sans-serif;text-align:center}#exampleNote{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:99;margin:0;width:max-content;max-width:min(460px,calc(100vw - 32px));padding:14px 18px;border-radius:14px;background:#17152b;color:#fff;font:16px/1.45 system-ui,sans-serif;box-shadow:0 14px 44px #0006}#exampleNote:empty{display:none}.exampleCredits{margin:0;padding:18px 6%;font:13px/1.5 system-ui,sans-serif;background:#17152b;color:#d9d6ea}</style>';
 const thanks='<p class=exampleCredits>Photos cropped or recolored, from Flickr by '+[...new Set(taken.map(x=>credits[x][1]))].join(', ')+', under CC BY 2.0. Sources are listed on the Launchpress first page.'+(taken.length<used.length?' Other photos by Launchpress.':'')+'</p>';
 const swap=(text,from,to)=>{if(text.split(from).length!==2)throw Error('The page has changed: '+from);return text.replace(from,()=>to)};
 let out=swap(html,'<meta charset=utf-8>','<meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name=robots content=noindex>');
 out=swap(out,'</head>',css+'</head>');out=out.replace(/<body[^>]*>/,m=>m+bar);out=swap(out,'</body>',thanks+'<script>('+guardLinks+')()</script></body>');
 return [shop.file+'.html',out]
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 for(const [name,html] of examplePages()){writeFileSync(new URL(name,folder),html);console.log(name,Math.round(html.length/1000)+' KB')}
 if(process.argv[2]==='pictures'){
 const {chromium}=await import('playwright'),chrome=await chromium.launch(),{execFileSync}=await import('node:child_process');
 for(const shop of shops)for(const [size,width,height,wide] of [['wide',1280,860,1100],['phone',390,800,420]]){
 // The first page does not show these two.
 if(['nourish-kitchen-wide','bloom-and-wick-phone'].includes(shop.file+'-'+size))continue;
 const page=await chrome.newPage({viewport:{width,height},deviceScaleFactor:1.5,reducedMotion:'reduce'});await page.goto(new URL(shop.file+'.html',folder).href);await page.evaluate(()=>{document.querySelector('.exampleBar').remove();return document.fonts.ready});await page.waitForTimeout(500);
 const to=fileURLToPath(new URL(shop.file+'-'+size,folder));await page.screenshot({path:to+'.png'});await page.close();execFileSync('convert',[to+'.png','-resize',String(wide),'-quality','80',to+'.webp']);execFileSync('rm',[to+'.png'])}
 await chrome.close();
 for(const [name,...how] of [['evening'],['lake'],['herbs'],['smoothie'],['lunches'],...['boots','tent','lantern','map'].map(x=>[x,'-resize','220x220^','-gravity','center','-extent','220x220'])])execFileSync('convert',[fileURLToPath(new URL('scripts/showcase/'+name+'.webp',root)),...how,'-quality','70',fileURLToPath(new URL(name+(how.length?'-small':'')+'.webp',folder))])
 }
}
