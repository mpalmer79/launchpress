import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {credits,examplePages,shops} from '../scripts/showcase.mjs';
import {previewFile} from '../scripts/preview-file.mjs';
const lf=s=>s.replaceAll('\r\n','\n'),html=lf(readFileSync('frontend/index.html','utf8')),stories=html.slice(html.indexOf('<section id=stories'),html.indexOf('<details class=photoCredits>')),parts=stories.split('<article ').slice(1);
test('the first page tells three stories, in the agreed words, each marked as fictional',()=>{
 assert.equal(parts.length,3);
 for(const [i,words] of [['Bloom &amp; Wick','Artisan candle shop','Sarah Mitchell','From handmade products to a professional storefront, everything came together in one place.'],['Summit Supply Co.','Outdoor lifestyle brand','Alex Morgan','Launchpress helped me turn my product ideas into a brand I could actually showcase.'],['Nourish Kitchen','Digital products and wellness','Jessica Bennett','I finally have a professional way to present my digital products without building a website from scratch.']].entries()){
 for(const x of [...words,'Fictional demonstration story','Fictional owner of '+words[0],'>Explore Example</button>','aria-label="Explore Example: '+words[0]+'"'])assert.ok(parts[i].includes(x),x);
 for(const img of parts[i].match(/<img[^>]*>/g))assert.match(img,/ width=\d+ height=\d+ alt="[^"]*" loading=lazy/)
 }
});
test('the example shops are what the page builder makes today. If this fails, run npm run showcase',()=>{
 for(const [name,page] of examplePages())assert.ok(lf(page)===lf(readFileSync('public/showcase/'+name,'utf8')),name)
});
test('an example says it is fictional, asks no other site for anything and leads to no real address',()=>{
 for(const [i,[name,page]] of examplePages().filter(([name])=>!name.includes('-promo')).entries()){
 assert.match(page,/<body[^>]*><p class=exampleBar><b>Example shop\.<\/b> .* fictional\. Nothing here is for sale\./,name);assert.ok(page.includes(', fictional owner'));assert.ok(page.includes("default-src 'none'"));
 assert.ok(!/(?:src|href)="(?:https?:)?\/\//.test(page),name);assert.ok(!/localStorage|indexedDB|fetch\(/.test(page),name);
 for(const m of page.matchAll(/mailto:([^?"']+)/g))if(m[1].includes('@'))assert.ok(m[1].endsWith('.example'),m[1]);
 assert.ok(shops[i].d.email.endsWith('.example'))
 }
});
test('each shop has four ads and a promo, made like the page and as closed off',()=>{
 for(const [i,shop] of shops.entries()){
 for(const x of ['story','portrait','square','wide'])assert.ok(parts[i].includes('src="showcase/'+shop.file+'-ad-'+x+'.webp"'),x);
 assert.ok(parts[i].includes('data-promo="showcase/'+shop.file+'-promo.html"'));
 const promo=lf(readFileSync('public/showcase/'+shop.file+'-promo.html','utf8'));assert.ok(promo.includes("default-src 'none'")&&promo.includes('drawMovie')&&promo.includes('"music":true')&&!/(?:src|href)="(?:https?:)?\/\/|localStorage|mailto:/.test(promo))
 }
});
test('every photo that is not ours is credited in the repository and on the first page',()=>{
 const doc=readFileSync('docs/PHOTOS.md','utf8'),ours=['summit','bridge','map','bowl','herbs','lunches'],files=readdirSync('scripts/showcase').filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5));
 assert.deepEqual(files.filter(f=>!credits[f]).sort(),[...ours].sort());assert.ok(Object.keys(credits).every(f=>files.includes(f)));
 for(const [title,by,url] of Object.values(credits))for(const text of [doc,html])assert.ok(text.includes(title)&&text.includes(by)&&text.includes(url),by)
});
test('the pictures stay small, all of them are there, and none is left over',()=>{
 const asked=new Set([...html.matchAll(/showcase\/([\w-]+\.\w+)/g)].map(m=>m[1])),there=readdirSync('public/showcase');assert.deepEqual([...asked].sort(),there.sort());
 const size=(end,ads=false)=>there.filter(f=>f.endsWith(end)&&f.includes('-ad-')===ads).map(f=>statSync('public/showcase/'+f).size);
 assert.ok(size('.webp').reduce((a,b)=>a+b)<600000);assert.ok(size('.webp',true).reduce((a,b)=>a+b)<450000);assert.ok(Math.max(...size('.webp'))<100000);assert.ok(Math.max(...size('.html'))<900000)
});
test('the one-file preview carries the examples inside it',()=>{const file=previewFile();assert.ok(!file.includes('"showcase/'));assert.equal(file.split('data-shop="data:text/html;base64,').length-1,html.split(/data-shop="showcase/).length-1);assert.ok(previewFile(false).length<file.length)});
test('each example names the look it was made in, for a page like it',()=>{for(const [i,{d}] of shops.entries())assert.ok(parts[i].includes('data-look="'+d.template+','+d.scheme+'"'))});
test('the page describes itself for search and shared links',()=>{const [,text]=html.match(/<meta name=description content="([^"]+)">/);assert.ok(text.length>70&&text.length<160);assert.match(html,/og:title/);assert.match(html,/<link rel=icon href="data:image\/svg/)});
