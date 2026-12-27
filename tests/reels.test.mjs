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
