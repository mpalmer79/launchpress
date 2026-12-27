// The kinds of short video, and the video for each day of the launch week.
import {browser} from './browser.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
const b=browser(),get=code=>JSON.parse(b.run('JSON.stringify('+code+')'));
const shop=(t,more={})=>'({...fields(),...starter('+JSON.stringify(t)+'),...'+JSON.stringify(more)+'})';
const candles='I make soy candles in amber, fig and cedar for $24 called Ember & Oak. Email hi@ember.example',kinds=d=>get('reelsFor('+d+').map(r=>r[0])'),scenes=(d,k)=>get('reelModel('+d+',0,'+JSON.stringify(k)+').scenes');
test('only the kinds of video a shop has facts for are offered',()=>{
 assert.deepEqual(kinds(shop(candles)),['Tour','Reveal','Choices','Steps']);assert.deepEqual(kinds(shop(candles,{sale:'18'})),['Tour','Reveal','Choices','Steps','Sale']);
 assert.deepEqual(kinds(shop(candles,{sale:'18',saleEnds:'2020-01-01'})),['Tour','Reveal','Choices','Steps'],'a sale that is over');assert.deepEqual(kinds(shop('Handmade mugs for $24')),['Tour','Reveal'],'no way to order yet');
 // A payment link does not work by email, so those steps would be untrue.
 assert.ok(!kinds(shop(candles,{pay:'https://pay.example/x'})).includes('Steps'));
 assert.deepEqual(get('reelsFor('+shop('Dog walking at $18 per visit. Email hi@lap.example')+').at(-1)'),['Steps','How to book']);
});
test('each kind has its own scenes, shows every choice, and falls back to the full promo',()=>{
 const d=shop(candles);assert.deepEqual(scenes(d,'Reveal'),['reveal','offer']);assert.deepEqual(scenes(d,'Choices'),['pick0','pick1','pick2','offer']);assert.deepEqual(scenes(d,'Steps'),['step0','step1','step2','offer']);
 assert.deepEqual(scenes(d,'Sale'),scenes(d,'Tour'),'no sale, no sale video');assert.deepEqual(get('reelModel('+d+',0)'),get('adModel('+d+',0)'),'the default is the promo as it was');
 const many=shop(candles,{choices:'Color: Red, Blue, Green, Navy, Black, White',seconds:'6'});assert.equal(scenes(many,'Choices').length,7);assert.equal(get('reelModel('+many+',0,"Choices").duration'),10.5);
 assert.deepEqual(get('reelModel('+shop(candles,{language:'de'})+',0,"Steps").steps.map(s=>s[0])').includes('Choose what you like'),false,'steps follow the page language');
 // The moving product sits before the logo, which the painter expects last.
 const logo=get('(m=>[m.hero,m.images.length,m.logo&&m.images.at(-1)===logoSrc])(reelModel('+d+',0,"Reveal"))');assert.equal(logo[0],logo[1]-1);
 const model=JSON.stringify(get('reelModel('+shop(candles,{sale:'18',goal:'98765'})+',0,"Sale")'));assert.ok(!model.includes('98765')&&!model.includes('hi@ember.example'));
});
test('every day of the week has a video about the same thing as its picture',()=>{
 const d=shop(candles),list=get('weekPlan('+d+').map(p=>[p.scene,weekReel('+d+',p)]).map(([s,m])=>[s,m.scenes,m.w,m.h,m.duration])');
 assert.equal(list.length,7);for(const [scene,shown,w,h,time] of list){assert.equal(shown.at(-1),'offer');assert.ok(shown[0]===scene||shown[0]==='reveal'&&scene==='split');assert.deepEqual([w,h,time],[1080,1920,6])}
 const more=shop('Mugs for £24, bowls for £30 and plates for £18. Email hi@pot.example');assert.deepEqual(get('weekPlan('+more+').filter(p=>p.scene==="range").map(p=>weekReel('+more+',p).scenes)'),[['pick0','pick1','pick2','offer']]);
});
test('the kind is saved with the project, older projects get the full promo, and unknown kinds are refused',()=>{
 b.run('var d=fields();d.sales=[]');assert.equal(b.run('parseProjects({projects:[{...d,reel:undefined}]})[0].reel'),'Tour');assert.equal(b.run('parseProjects({projects:[{...d,reel:"Steps"}]})[0].reel'),'Steps');assert.throws(()=>b.run('parseProjects({projects:[{...d,reel:"<b>"}]})'));
});
test('the names on the scene buttons are the seller’s own',()=>{
 const m='reelModel('+shop(candles)+',0,"Choices")';assert.deepEqual(get(m+'.scenes.map((s,i)=>sceneName('+m+',s,i))'),['Amber','Fig','Cedar','Offer']);
});
test('a photo story uses the shop’s own photos and words, one per photo, and needs two photos',()=>{
 const pic=n=>'data:image/webp;base64,'+n.repeat(8),photos={media:'custom',layout:'gallery',picture:pic('A'),pictureB:pic('B'),pictureC:pic('C'),features:'Two wicks and gift box',headline:'Stay in.'},d=shop(candles,photos);
 assert.ok(kinds(d).includes('Photos'));assert.ok(!kinds(shop(candles,{...photos,pictureB:'',pictureC:''})).includes('Photos'));assert.ok(!kinds(shop(candles)).includes('Photos'));
 assert.deepEqual(scenes(d,'Photos'),['shot0','shot1','shot2','offer']);assert.deepEqual(get('reelModel('+d+',0,"Photos").story'),['Stay in.','Two wicks','Gift box']);
 assert.deepEqual(get('reelModel('+shop(candles,{...photos,features:''})+',0,"Photos").story'),['Stay in.','',''],'nothing is made up for the others');
});
test('the moving first screen names each scent once, keeps the headline readable, and is off for older pages',()=>{
 const d=shop(candles,{headline:'Light <one> & stay in.'}),html=b.run('studioPage('+d+')');
 assert.equal(b.run('starter('+JSON.stringify(candles)+').entry'),'On');assert.equal(html.match(/class=turn /g).length,3);assert.match(html,/<div class=turns aria-hidden="true"/);assert.match(html,/&lt;one&gt;<\/span> <span/);
 const h1=html.match(/<h1.*?<\/h1>/)[0].replace(/<[^>]*>/g,'');assert.equal(h1,'Light &lt;one&gt; &amp; stay in.');
 // Firefox drops the space between two moving words where the line wraps, so the heading carries its whole text.
 assert.match(html,/<h1[^>]* aria-label="Light &lt;one&gt; &amp; stay in\."/);
 assert.ok(html.includes('.turns{display:none}'),'nothing runs with reduced motion');
 const off=b.run('studioPage('+shop(candles,{entry:'None'})+')');assert.ok(!/class=turn|class=w |@keyframes word/.test(off));
 b.run('var d=fields();d.sales=[]');assert.equal(b.run('parseProjects({projects:[{...d,entry:undefined}]})[0].entry'),'None');assert.throws(()=>b.run('parseProjects({projects:[{...d,entry:"x"}]})'));
 // Sizes have no color, and photos are never mixed with drawings.
 assert.ok(!b.run('studioPage('+shop('T-shirts in small, medium and large for $25. Email hi@tee.example')+')').includes('class=turn '));
 assert.ok(!b.run('studioPage('+shop(candles,{media:'custom',picture:'data:image/webp;base64,AAAAAAAA'})+')').includes('class=turn '));
});
