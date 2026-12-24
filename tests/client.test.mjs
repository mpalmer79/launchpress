import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const source=['app','photos','media','sales','motion','studio','cloud','files'].map(n=>readFileSync('frontend/'+n+'.js','utf8')).join('\n');
let cloud={revision:0};
function browser(seed,{account='',storage={}}={}){
 const el={},document={querySelector:()=>({content:account}),querySelectorAll:()=>[],getElementById:k=>el[k]??={value:'',validity:{valid:true},addEventListener(){},style:{},options:[],replaceChildren(...args){this.options=args},querySelectorAll(){return[]},firstChild:{style:{}},showModal(){},close(){}}};
 const localStorage={getItem:k=>localStorage[k]??null,setItem:(k,v)=>localStorage[k]=v,removeItem:k=>delete localStorage[k],...storage};
 if(seed)localStorage.press2=seed;
 document.getElementById('idea').value='Sell a hiking guide for families at $19 called Trail Notes.';
 document.getElementById('theme').options=[{value:'Alpine sunset'},{value:'Indigo orbit'},{value:'Citrus studio'}];el.theme.selectedIndex=0;
 const fetch=async(url,{body,method})=>{
 if(body){let d=JSON.parse(body);if(d.revision!==cloud.revision)return new Response(null,{status:409});if(method==='DELETE')cloud={revision:cloud.revision+1,data:null};else cloud={...d,revision:cloud.revision+1,modified:new Date().toISOString()}}
 return Response.json(cloud)
 };
 const ctx=vm.createContext({document,localStorage,fetch,confirm:()=>true,URL,crypto,TextEncoder,btoa,Option:function(t,v){this.value=v}});
 vm.runInContext(source,ctx);
 return {el,localStorage,run:code=>vm.runInContext(code,ctx)}
}
test('legacy project and paid order survive cloud transfer and stale save',async()=>{
 let initial=browser();let sample=JSON.parse(initial.localStorage.press2);
 sample.projects[0].brand='Field Guide';
 sample.projects[0].sales=[{ref:'INV8',name:'Sample',email:'buyer@example.org',item:'Guide',brand:'Field Guide',date:'Today',url:'',changed:'Today',state:'Paid',cents:1900}];
 let first=browser(JSON.stringify(sample)),second=browser();
 await first.el.cloudButton.onclick();await first.el.uploadCloud.onclick();
 assert.equal(cloud.revision,1);
 await second.el.cloudButton.onclick();assert.equal(second.el.uploadCloud.disabled,true);second.el.readCloud.onclick();
 assert.equal(second.el.brand.value,'Field Guide');assert.equal(second.run('ordersForProject()[0].state'),'Paid');
 assert.ok(second.localStorage.pressRecovery);
 assert.equal(second.run("page(projects[active]).includes('buyer@example.org')"),false);
 await first.el.uploadCloud.onclick();await second.el.uploadCloud.onclick();
 assert.match(second.el.cloudInfo.textContent,/newer/);
});
test('photos in both public formats and attachment in private draft only',()=>{
 let b=browser();
 assert.ok(b.run('page(fields()).includes(photos[0])'));
 assert.ok(b.run('poster(fields()).includes(photos[0])'));
 let draft=b.run("letterFile({name:'Test',email:'sample@example.com',ref:'001',brand:'LP',item:'Guide'},{filename:'guide.pdf'},new TextEncoder().encode('private data'))");
 assert.ok(draft.includes('X-Unsent: 1'));assert.ok(draft.includes('guide.pdf'));assert.ok(draft.includes(btoa('private data')));
 assert.ok(!b.run("page(fields()).includes('guide.pdf')"));
});
test('gallery, legacy import and public export boundaries',()=>{
 const b=browser();
 b.run("let d={...fields(),cover:'2',sales:[{email:'secret@example.org'}]};");
 assert.equal(b.run("frames(d).length"),3);
 assert.ok(b.run("poster(d).includes(photos[6])"));
 assert.ok(b.run("!page(d).includes('secret@example.org')"));
 assert.equal(b.run("frames({...d,layout:'single'}).length"),1);
 assert.ok(b.run("!page({...d,layout:'single'}).includes(photos[0])"));
 assert.equal(b.run("delete d.layout;delete d.cover;delete d.pictureB;delete d.pictureC;delete d.sales;parseProjects({projects:[d]})[0].layout"),'gallery');
 assert.throws(()=>b.run("parseProjects({projects:[{...d,pictureB:'bad data'}]})"));
 assert.ok(b.run("!page({...d,media:'art',picture:'data:image/webp;base64,abcd'}).includes('base64,abcd')"));
});
test('four ad sizes divide text and image areas equally',()=>{
 const b=browser();
 for(let [i,w,h] of [[0,1080,1080],[1,1080,1350],[2,1080,1920],[3,1920,1080]]){
 const svg=b.run('poster(fields(),'+i+')');
 assert.ok(svg.includes('viewBox="0 0 '+w+' '+h+'"'));
 assert.ok(svg.includes('<image width="'+(w>h?w/2:w)+'" height="'+(w>h?h:h/2)+'"'));
 }
});
test('private data stays out of animated exports and custom text is escaped',()=>{
 const b=browser();
 b.run("let custom={...fields(),headline:'</script><i>Title',placement:'Photo left',question:'Help?',answer:'<img>',palette:'Midnight',callout:'Get a copy',pay:'https://example.org/privatecheckout',sales:[{email:'buyer@example.org'}]}");
 const html=b.run('animatedPage(campaign(custom))');
 assert.ok(!html.includes('buyer@example.org')&&!html.includes('privatecheckout'));
 assert.equal(html.match(/<\/script>/g).length,1);
 new vm.Script(html.split('<script>')[1].split('</script>')[0]);
 let landing=b.run('page(custom)');
 for(const value of ['grid-column:2','&lt;img&gt;','Get a copy','#11182a','&lt;/script&gt;'])assert.ok(landing.includes(value),value);
 assert.ok(b.run("poster(custom).includes('#11182a')"));
 assert.ok(b.run("contrast(...brandColors({...custom,palette:'Custom',paper:'#fffffe',typeInk:'#ffffff'}))>=4.5"));
});
test('promo frames use equal areas at start, transitions and end',()=>{
 const b=browser();
 b.run("let bounds, mock={getContext:()=>({save(){},restore(){},beginPath(){},rect(...args){bounds=args},clip(){},translate(){},fillText(){},fillRect(){},drawImage(){},measureText:s=>({width:s.length*8})})}");
 for(const i of [0,1,2,3]){
 for(const t of [0,3.25,6.5,9]){
 assert.ok(b.run('formatIndex='+i+';{const m=campaign(fields());drawPromo(mock,m,[{naturalWidth:300,naturalHeight:400}],'+t+');bounds[2]*bounds[3]===m.w*m.h/2}'))
 }
 }
});
test('idea parser keeps price, name and contents wherever they appear',()=>{
 const b=browser(),parse=text=>JSON.parse(b.run('JSON.stringify(parse('+JSON.stringify(text)+'))'));
 const cases=[
 ['Sell a guide including maps for $20 called Foo',{brand:'Foo',item:'Guide',price:'20',features:'maps'}],
 ['Offer coaching at $1,200.50/yr named "Peak Co". Includes calls including Q&A.',{brand:'Peak Co',item:'Coaching',price:'1200.50',term:'Yearly',features:'calls including Q&A.'}],
 ['Sell a card set called “Gifts for Dads” at $9.50',{brand:'Gifts for Dads',item:'Card set',price:'9.50'}],
 ['Sell a course. Include a $5 coupon and a class called Yoga',{brand:'Course',item:'Course',price:''}],
 ['Offer lawn care for homeowners in Manchester for $50 per month called GreenCo',{brand:'GreenCo',item:'Lawn care',who:'homeowners in Manchester',price:'50',term:'Monthly'}],
 ['Sell a box called Kit Club at $30 for kids for school',{brand:'Kit Club',item:'Box',who:'kids for school',price:'30'}],
 ['Sell a weekend hiking guide for New England families at $19 called Trail Notes. Include 12 short hikes, parking tips and printable packing lists.',{brand:'Trail Notes',item:'Weekend hiking guide',who:'New England families',price:'19',term:'One time',features:'12 short hikes, parking tips and printable packing lists.'}],
 ['Offer monthly bookkeeping for freelance designers at $89 per month called Balance Club. Include expense sorting, monthly reports and a review call.',{brand:'Balance Club',item:'Monthly bookkeeping',who:'freelance designers',price:'89',term:'Monthly'}]
 ];
 for(const [text,want] of cases){const got=parse(text);for(const k in want)assert.equal(got[k],want[k],text+' -> '+k)}
});
test('prices are shown as currency',()=>{
 const b=browser(),cost=(price,term='One time')=>b.run('cost('+JSON.stringify({price,term})+')');
 assert.equal(cost('19'),'$19');assert.equal(cost('19.5'),'$19.50');assert.equal(cost('1200','Monthly'),'$1,200 / month');assert.equal(cost(''),'Price on request');
});
test('accounts sharing a browser stay separate',async()=>{
 cloud={revision:0};
 const alice=browser(null,{account:'aaa'});alice.el.brand.value='ALICE';alice.run('render()');
 await alice.el.cloudButton.onclick();await alice.el.uploadCloud.onclick();
 const saved={...alice.localStorage};
 assert.ok(saved['press2:aaa'].includes('ALICE'));assert.equal(saved.press2,undefined);
 const bob=browser(null,{account:'bbb',storage:saved});
 assert.notEqual(bob.el.brand.value,'ALICE');assert.equal(bob.el.legacy.hidden,true);
 await bob.el.cloudButton.onclick();
 assert.equal(bob.el.uploadCloud.disabled,true,'a cloud copy this account has not loaded cannot be overwritten');
});
test('unowned projects are offered, then moved on request only',()=>{
 const old=browser();old.el.brand.value='OLD SHOP';old.run('render()');
 const press2=old.localStorage.press2;
 const b=browser(press2,{account:'aaa',storage:{pressCloudVersion:'4'}});
 assert.equal(b.el.legacy.hidden,false);assert.notEqual(b.el.brand.value,'OLD SHOP');
 b.el.adoptLegacy.onclick();
 assert.equal(b.el.brand.value,'OLD SHOP');assert.equal(b.run('projects.length'),1);
 assert.equal(b.localStorage.press2,undefined);assert.equal(b.localStorage.pressCloudVersion,undefined);
 const full=browser(press2,{account:'aaa'}),write=full.localStorage.setItem;
 full.localStorage.setItem=(k,v)=>{if(v.includes('OLD SHOP')&&k!=='press2')throw Error('quota');write(k,v)};
 full.el.adoptLegacy.onclick();
 assert.equal(full.localStorage.press2,press2,'nothing is lost when storage is full');
});
test('projects can be deleted, the last one becomes blank',()=>{
 const b=browser();b.run("addProject({...blank(),brand:'Second'})");
 b.el.removeProject.onclick();
 assert.equal(b.run('projects.length'),1);assert.ok(!b.localStorage.press2.includes('Second'));
 b.el.removeProject.onclick();
 assert.equal(b.run('projects.length'),1);assert.equal(b.el.brand.value,'');assert.ok(!b.localStorage.press2.includes('Trail Notes'));
});
test('cloud copy can be deleted and saved again',async()=>{
 cloud={revision:0};
 const b=browser(null,{account:'aaa'});
 await b.el.cloudButton.onclick();await b.el.uploadCloud.onclick();await b.el.deleteCloud.onclick();
 assert.equal(cloud.data,null);assert.equal(cloud.revision,2);assert.equal(b.el.uploadCloud.disabled,false);
 await b.el.uploadCloud.onclick();assert.equal(cloud.revision,3);assert.ok(cloud.data.projects.length);
});
