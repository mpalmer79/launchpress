import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,statSync} from 'node:fs';
import {browser} from './browser.mjs';
import {covers,credits,examplePages,shops} from '../scripts/showcase.mjs';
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
 for(const [i,[name,page]] of examplePages().filter(([name])=>name.endsWith('.html')&&!name.includes('-promo')).entries()){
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
 assert.deepEqual(files.filter(f=>!credits[f]).sort(),[...ours,...Object.keys(covers)].sort());for(const from of Object.values(covers).flat())assert.ok(credits[from]||ours.includes(from),from);assert.ok(Object.keys(credits).every(f=>files.includes(f)));
 for(const [title,by,url] of Object.values(credits))for(const text of [doc,html])assert.ok(text.includes(title)&&text.includes(by)&&text.includes(url),by)
});
test('the pictures stay small, all of them are there, and none is left over',()=>{
 const asked=new Set([...html.matchAll(/showcase\/([\w-]+\.\w+)/g)].map(m=>m[1])),there=readdirSync('public/showcase');assert.deepEqual([...asked].sort(),there.sort());
 const size=(end,ads=false)=>there.filter(f=>f.endsWith(end)&&f.includes('-ad-')===ads).map(f=>statSync('public/showcase/'+f).size);
 assert.ok(size('.webp').reduce((a,b)=>a+b)<600000);assert.ok(size('.webp',true).reduce((a,b)=>a+b)<450000);assert.ok(Math.max(...size('.webp'))<100000);assert.ok(Math.max(...size('.html'),...size('.json'))<900000)
});
test('the one-file preview carries the examples inside it',()=>{const file=previewFile();assert.ok(!file.includes('"showcase/'));assert.equal(file.split('data-shop="data:text/html;base64,').length-1,html.split(/data-shop="showcase/).length-1);assert.ok(previewFile(false).length<file.length)});
test('each example names the look it was made in, for a page like it',()=>{for(const [i,{d}] of shops.entries())assert.ok(parts[i].includes('data-look="'+d.template+','+d.scheme+'"'))});
test('the page describes itself for search and shared links',()=>{const [,text]=html.match(/<meta name=description content="([^"]+)">/);assert.ok(text.length>70&&text.length<160);assert.match(html,/og:title/);assert.match(html,/<link rel=icon href="data:image\/svg/)});
const get=(b,x)=>JSON.parse(b.run('JSON.stringify('+x+')')),pages=()=>examplePages().filter(([n])=>n.endsWith('.html')&&!n.includes('-promo'));
test('each example is a shop of its own: six products or more, each with a photo, a price, words and facts',()=>{
 const looks=new Set(),lists=[];
 for(const [i,[name,html]] of pages().entries()){
 const cards=html.match(/<li data-in="[\s\S]*?<div class=pay>[\s\S]*?<\/div><\/li>/g);assert.equal(cards.length,[6,6,8][i],name);
 for(const c of cards){assert.match(c,/<img alt="[^"]+"[^>]* src="data:image/);assert.match(c,/class=cost>.*\$\d/);assert.match(c,/class=about1>[^<]{30,}/);assert.match(c,/<ul class=specs>(<li>[^<]+<\/li>){2,}/);assert.match(c,/class=tag>[^<]+</)}
 assert.equal(new Set(cards.map(c=>c.match(/src="([^"]+)"/)[1])).size,cards.length,'no photo twice');assert.equal(html.match(/<button type=button aria-pressed=false data-in=/g).length,3);
 looks.add(shops[i].d.template);lists.push(html.match(/<nav[\s\S]*?<\/nav>/)[0])
 }
 assert.equal(looks.size,3);assert.equal(new Set(lists).size,3,'each has a menu of its own');
 const [candles,outdoors,food]=pages().map(p=>p[1]);assert.ok(candles.includes('>Autumn evenings</button>'));assert.match(outdoors,/\$128<[\s\S]*\$148/);assert.equal(food.match(/<div class=sample>/g).length,6);assert.equal(food.match(/class=tag>Bundles</g).length,2)
});
test('a template is an ordinary project that leaves the made-up address behind and names the photographers',()=>{
 for(const [i,shop] of shops.entries()){
 const b=browser(),raw=readFileSync('public/showcase/'+shop.file+'.json','utf8'),d=JSON.parse(raw);assert.ok(parts[i].includes('data-copy="showcase/'+shop.file+'.json"'));assert.ok(!raw.includes('@'));
 b.run('var got=parseProjects({projects:[{...blank(),...'+raw+'}]})[0]');assert.deepEqual(get(b,'[got.template,got.example,got.email,got.details===got.details.trim(),hasShelf(got)]'),[shop.d.template,shop.brand,'',true,true]);
 assert.ok(d.answerC.includes('CC BY 2.0'));for(const x of [...shop.photos,...Object.keys(shop.shots)].flatMap(x=>covers[x]||x))if(credits[x])assert.ok(d.answerC.includes(credits[x][1]),x);
 assert.match(b.run('nextStep(got)[0]'),/copy of an example/);assert.match(b.run("nextStep({...got,brand:'Mine'})[0]"),/made-up one/);assert.ok(!/example/.test(b.run("nextStep({...got,brand:'Mine',aboutName:'Ana'})[0]")))
 }
});
