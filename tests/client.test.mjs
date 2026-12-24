import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync('frontend/index.html','utf8');
const source=[html.split('<script>')[1].split('</script>')[0],...['photos','media','sales','motion','studio','cloud','files'].map(n=>readFileSync('frontend/'+n+'.js','utf8'))].join('\n');
let cloud={revision:0};
function browser(seed){
 const el={},document={getElementById:k=>el[k]??={value:'',validity:{valid:true},addEventListener(){},style:{},options:[],replaceChildren(...args){this.options=args},querySelectorAll(){return[]},firstChild:{style:{}},showModal(){},close(){}}};
 const localStorage={getItem:k=>localStorage[k]??null,setItem:(k,v)=>localStorage[k]=v};
 if(seed)localStorage.press2=seed;
 document.getElementById('idea').value='Sell a hiking guide for families at $19 called Trail Notes.';
 document.getElementById('theme').options=[{value:'Alpine sunset'},{value:'Indigo orbit'},{value:'Citrus studio'}];el.theme.selectedIndex=0;
 const fetch=async(url,{body})=>{
 if(body){let d=JSON.parse(body);if(d.revision!==cloud.revision)return new Response(null,{status:409});cloud={...d,revision:cloud.revision+1,modified:new Date().toISOString()}}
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
