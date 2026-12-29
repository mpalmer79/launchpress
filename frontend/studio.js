// Fields added with the designs. Projects saved before them have no template and stay on the 1.7 page, called Classic.
const pageDefaults={template:'Classic',scheme:'',accent:'#6042ef',artKind:'auto',unit:'',subhead:'',benefits:'',about:'',aboutName:'',questionB:'',answerB:'',questionC:'',answerC:'',closing:'',opening:'Photo',reel:'Tour',entry:'None',logo:'Show',music:'None',logoTone:'',currency:'USD',others:'',shotNames:'',site:'',season:'',week:'',posted:'',basket:'None',quotes:'',social:'',cutouts:'',language:'en',sale:'',saleEnds:'',choices:'',extras:'None',details:'',collections:'',example:'',launchStep:'',sells:'',bizType:'',category:'',voice:'',typeset:'',accentB:'',catalog:'',sampleBusiness:'',brief:'',area:'',phone:''};
const defaults={...styleDefaults,...pageDefaults,media:'auto',picture:'',pictureB:'',pictureC:'',pictureD:'',pictureE:'',pictureF:'',pictureG:'',pictureH:'',logoImage:'',shotA:'',shotB:'',shotC:'',shotD:'',shotE:'',shotF:'',shotG:'',shotH:'',cover:'0',layout:'gallery',delivery:'',policy:'',goal:'5000',fee:'0',fixed:'0',variable:'0',overhead:'0',orders:'50',review:'',tested:''};
ids.push(...Object.keys(defaults));
// Counts every project that is opened, so the assistant knows when it looks at another one.
let openings=0;
let originalIdea="",projects=[],active=0,revision='',conflict=false,photosLost=false;
function persist(d){
 d.sales=projects[active]?.sales||[];projects[active]=d;
 $('project').options[active].textContent=d.brand||'Untitled';
 try{
 if(conflict||(localStorage.getItem(store('press2'))||'')!==revision){conflict=true;$('save').className='bad';$('save').textContent=photosLost?'Your photos could not be opened. Nothing was changed. Close other tabs and reload.':'Another tab changed your pages. Back up this tab, then reload.';return}
 const data=snapshot(projects,active);
 if(data!==revision)localStorage.setItem(store('press2'),data);revision=data;
 $('save').textContent='Saved';$('save').className='';
 }catch{$('save').className='bad';$('save').textContent='Not saved. Storage is full. Back up now.'}
}
function openProject(index){
 openings++;resetSales();forget();active=index;originalIdea=projects[index].idea||"";
 $('project').replaceChildren(...projects.map((p,i)=>new Option(p.brand||'Untitled',i)));
 $('project').value=index;
 $('status').textContent='';
 fill({...defaults,...projects[index]});
 syncChecks()
}
function addProject(d){projects.push({...defaults,...d});openProject(projects.length-1)}
$('project').onchange=e=>openProject(+e.target.value);
const blank=()=>({...Object.fromEntries(ids.map(k=>[k,''])),...defaults,term:'One time',theme:$('theme').options[0].value});
$('add').onclick=openWelcome;
$('removeProject').onclick=()=>{
 if(conflict||revision!==(localStorage.getItem(store('press2'))||'')){$('status').textContent='Another tab changed your pages. Back up this tab, then reload.';return}
 const p=projects[active],count=p.sales?.length||0;
 if(!confirm('Delete "'+(p.brand||'Untitled')+'"'+(count?' and its '+count+' order record(s)':'')+' from this browser? This cannot be undone. Any cloud copy keeps it until you save to the cloud again.'))return;
 projects.splice(active,1);if(!projects.length)projects.push(blank());
 openProject(Math.min(active,projects.length-1));$('status').textContent='Page deleted.'
};
$('duplicate').onclick=()=>{let d=fields();addProject({...d,brand:d.brand.slice(0,48)+' copy',pay:'',site:'',week:'',posted:'',review:'',tested:''});$('status').textContent='Copy created. Add a checkout link for this offer.'};
$('backup').onclick=()=>download('launchpress-projects.json',JSON.stringify({format:'launchpress2',projects},null,2),'application/json');
$('restore').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{
 // Photos are no longer held to the browser's small text storage, so a backup can be far bigger than before.
 if(f.size>300000000)throw Error();
 let data=JSON.parse(await f.text());
 if(data.format!=='launchpress2'||!Array.isArray(data.projects)||!data.projects.length||data.projects.length>500)throw Error();
 let entries=parseProjects(data);
 await keepPhotos(entries);
 let start=projects.length;projects.push(...entries);openProject(start);closeWelcome();
 $('status').textContent=entries.length+' imported. Verify all payment destinations before sharing.'
 }catch{$('status').textContent='Choose a valid Launchpress backup file.'}
 e.target.value=''
};
// The two boxes are drawn from their fields by plan().
function syncChecks(){}
$('checklist').addEventListener('change',e=>{const k=e.target.dataset.check;if(k){$(k).value=e.target.checked?'yes':'';render()}});
for(let k of ids)if(!['goal','fee','fixed','variable','overhead','orders','review','tested','idea','site','week','posted','launchStep'].includes(k)){
 $(k).addEventListener('input',()=>{
 $('review').value='';$('tested').value='';
 if(['term','price','item'].includes(k)&&$('pay').value){$('pay').value='';$('status').textContent='The offer changed, so the checkout link was removed. Add the one that matches, or undo.'}
 syncChecks();refresh()
 })
}
for(const k of ['goal','fee','fixed','variable','overhead','orders','site','week','posted'])$(k).addEventListener('input',refresh);
function economics(d,price=+d.price){
 let period=d.term==='Yearly'?12:1;
 let contribution=Math.round((price*(1-d.fee/100)-d.fixed-d.variable)*100)/100;
 let count=contribution>0?Math.ceil((+d.goal + +d.overhead)*period/contribution-1e-9):null;
 return {count,contribution,net:d.orders*contribution/period-d.overhead,gross:d.orders*price/period}
}
// Money in the currency of the open page, or of one order.
const cash=(n,code=$('currency').value)=>moneyText(n,code);
function plan(d){
 const tasks=[['Name, product and price',d.item&&d.brand&&hasPrice(d)&&$('price').validity.valid,!d.brand?'brand':!d.item?'item':'price'],['Who it is for and what is included',d.who&&d.features,d.who?'features':'who'],['Delivery and refund terms',d.delivery&&d.policy,d.delivery?'policy':'delivery'],['A way to order',link(d)&&$('email').validity.valid,'pay'],['I read every word on the page',d.review==='yes','reviewBox'],['I opened the downloaded page and tested the order button',d.tested==='yes','testedBox'],['The page is online and its address is added',siteLink(d),'site']],all=tasks.length;
 let done=tasks.filter(t=>t[1]).length;
 paint($('checklist'),'<div class=row><h1>'+(done===all?'Ready to launch':'Launch checklist')+'</h1><b>'+done+' of '+all+'</b></div><progress max='+all+' value='+done+' aria-label="Launch checklist"></progress>'+tasks.map(([label,ok,k])=>k.endsWith('Box')?'<label class="task'+(ok?' ok':'')+'"><input type=checkbox data-key='+k+' data-check='+k.slice(0,-3)+(ok?' checked':'')+'><span>'+label+'</span></label>':'<div class="task'+(ok?' ok':'')+'"><span class=dot aria-hidden=true></span><span>'+label+'<span class=hide>'+(ok?', done':', to do')+'</span></span>'+(ok?'':'<button type=button data-go='+k+'>Add</button>')+'</div>').join('')+'<p class=tip>Share the ads with your link. Printed codes and ready-made words use it too.</p>');
 $('score').textContent=done+'/'+all;
 let output=$('results');
 if(!hasPrice(d)||['price','goal','fee','fixed','variable','overhead','orders'].some(k=>!d[k]||!$(k).validity.valid||!Number.isFinite(+d[k])||+d[k]>1e9)){
 output.textContent='Enter a price and valid costs to compare scenarios.';return}
 let a=economics(d),one=d.term==='One time',unit=one?'sales per month':'active subscribers';
 $('volume').textContent=one?'Sales per month':'Active subscribers';
 output.innerHTML='<div class="metric"><small>Estimated monthly profit before tax</small><strong>'+cash(a.net)+'</strong><span>'+cash(a.gross)+' gross • '+cash(a.contribution)+' per payment after variable costs</span></div><h3>Price comparison</h3><small>To earn '+cash(d.goal)+' per month after modeled costs</small><table><thead><tr><th>Price</th><th>Required '+unit+'</th></tr></thead><tbody>'+[.8,1,1.2].map(m=>{let price=Math.round(d.price*m*100)/100,b=economics(d,price);return '<tr><td>'+cash(price)+(m===1?' • Current':'')+'</td><td>'+(b.count===null?'No positive margin':b.count.toLocaleString('en-US'))+'</td></tr>'}).join('')+'</tbody></table><small>'+(d.term==='Yearly'?'Annual payments and per-payment costs are spread over 12 months. ':'')+'Assumes steady volume. Enter actual fees and costs. Estimates exclude taxes and any expenses omitted above.</small>'
}
$('plan').onclick=()=>{tab='plan';render()};
$('currency').replaceChildren(...currencies.map(([code,name])=>new Option(code+', '+name,code)));
$('artKind').replaceChildren(new Option('Choose for me','auto'),...[...new Map(kinds.map(k=>[k[0],k[5]]))].map(([v,t])=>new Option(t,v)),new Option('Simple shapes','shape'));
function panels(d){
 const selling=tab==='sales',planning=tab==='plan';
 $('sales').hidden=!selling;$('planner').hidden=!planning;$('stage').hidden=selling||planning;$('viewBar').hidden=selling||planning;$('promoOptions').hidden=tab!=='motion';
 if(selling)paintSales();
 plan(d);paintWeek(d);if(planning&&studio(d)){const r=readiness(d);$('guideNote').textContent=r.score+'% ready. '+(r.next[0]?'Next: '+r.next[0].label.toLowerCase()+'.':'Everything on the list is done.')}return selling||planning
}
let old,waiting=null;
try{revision=localStorage.getItem(store('press2'))||'';let data=JSON.parse(revision||'null');if(data){projects=data.projects;active=data.active}else old=JSON.parse(localStorage.getItem(store('press1')))}catch{conflict=true}
const neverSaved=!revision;
const sample={idea:samples[0],...parse(samples[0])};
const isSample=p=>!p.sales?.length&&ids.every(k=>(p[k]??defaults[k]??'')===(sample[k]??defaults[k]??''));
function start(){
 if(!projects.length)projects=[old||sample];
 openProject(projects[active]?active:0);openPanel('design',false);
 // A plain visit starts on the first page, with a button to go on. An address that names a view opens that view.
 const going=Boolean(projects[active].launchStep);
 if(!conflict){
 if(cameTo==='launch'||cameTo==='link'&&going&&localStorage.getItem(store('pressLaunch')))return going?resumeLaunch():openLaunch();
 if(!cameTo||(cameTo==='editor'?neverSaved:firstRun())&&!legacy.length)return openWelcome()
 }
 markPlace(cameTo!=='link')
}
// Saves photos from older versions in the photo store, then clears photos nothing uses.
async function settlePhotos(){
 if(conflict||typeof indexedDB==='undefined')return;
 try{
 if(photosOf(projects).some(v=>!photoIds.has(v))&&await keepPhotos(projects)&&!queued)persist(fields());
 const key=store('pressRecovery'),text=localStorage.getItem(key),data=text&&JSON.parse(text);
 if(data&&photosOf(data.projects).some(v=>validPhoto(v))&&await keepPhotos(data.projects)&&localStorage.getItem(key)===text)localStorage.setItem(key,snapshot(data.projects,data.active));
 await tidyPhotos()
 }catch{}
}
// Projects saved while signed out, or before 1.7, have no owner. Ask before attaching them to an account.
let legacy=[];
if(account)try{legacy=(JSON.parse(localStorage.getItem('press2')||'null')?.projects||[]).filter(p=>!isSample(p))}catch{}
if(hasRefs(projects)){
 waiting=projects;projects=[];
 withSamples(()=>findPhotos(waiting).then(({list,missing})=>{projects=list;start();if(missing)$('status').textContent=missing+' photo(s) are no longer in this browser. Add them again or load a backup.'},()=>{conflict=photosLost=true;projects=waiting.map(p=>({...p,...Object.fromEntries(imageKeys.map(k=>[k,localRef.test(p[k])?'':p[k]]))}));start()}).then(settlePhotos))
}else if(!samplesDone&&!old&&!legacy.length&&!conflict&&(!projects.length||firstRun())&&(cameTo!=='editor'||neverSaved)){
 // Someone new sees the first page at once. The sample photos come in behind it, before the editor can open.
 start();withSamples(()=>{render();if(!$('stepOne').hidden)liveLooks();else if(looksFor)paintLooks();settlePhotos()})
}else withSamples(()=>{start();settlePhotos()})
$('legacy').hidden=!legacy.length;
$('legacyInfo').textContent='This browser has '+legacy.length+' page(s) that are not linked to an account. Add them only if they are yours.';
$('skipLegacy').onclick=()=>{$('legacy').hidden=true};
$('adoptLegacy').onclick=()=>{
 // Photos of signed-out pages are read from the shared store, then kept under this account.
 if(!photosOf(legacy).length)return adopt(legacy);
 return findPhotos(legacy,'photo').then(async({list})=>{await keepPhotos(list);adopt(list)},()=>{$('status').textContent='The photos in these pages could not be opened. Close other tabs, reload and try again.'})
};
function adopt(list){
 const raw=localStorage.getItem('press2'),before=projects;
 if(conflict||!raw)return;
 localStorage.removeItem('press2');
 const keep=projects.length===1&&isSample(projects[0])?[]:projects;
 projects=[...keep,...list.map(p=>({...defaults,...p}))];openProject(keep.length);
 if(revision!==snapshot(projects,active)){
 projects=before;localStorage.setItem('press2',raw);openProject(0);
 $('status').textContent='Not enough browser storage to add these pages. Delete or back up some first.';return
 }
 // The recovery copy keeps its photo references, so only one without them can move.
 const recovery=localStorage.getItem('pressRecovery');
 if(recovery&&!recovery.includes('"local:')&&!localStorage.getItem(store('pressRecovery')))try{localStorage.removeItem('pressRecovery');localStorage.setItem(store('pressRecovery'),recovery)}catch{}
 localStorage.removeItem('pressCloudVersion');
 $('status').textContent=list.length+' page(s) added to this account.';legacy=[];$('legacy').hidden=true
}
function parseProjects(data,reset=true){return data.projects.map(p=>({sales:validateSales(p.sales),...Object.fromEntries(ids.map(k=>{
 if(Object.hasOwn(styleDefaults,k)){
 const v=p[k]??styleDefaults[k];
 if(typeof v!=='string'||v.length>450||(['paper','typeInk'].includes(k)&&!/^#[0-9a-f]{6}$/i.test(v))||($(k).tagName==='SELECT'&&![...$(k).options].some(o=>o.value===v)))throw Error('Invalid design setting.');
 return [k,v]
 }
 if(Object.hasOwn(pageDefaults,k)){
 const v=p[k]??pageDefaults[k];
 if(typeof v!=='string'||v.length>({details:6000,catalog:20000,brief:9000}[k]||2000)||k==='catalog'&&v&&!readCatalog(v)||k==='brief'&&v&&!readBrief(v)||launchChoices[k]&&v&&!launchChoices[k].includes(v)||k==='accentB'&&v&&!isHex(v)||k==='accent'&&!isHex(v)||k==='template'&&v!=='Classic'&&!Object.hasOwn(designs,v)||k==='artKind'&&!['auto','shape',...kinds.map(x=>x[0])].includes(v)||k==='opening'&&!['Photo','Split','Headline'].includes(v)||k==='entry'&&!['On','None'].includes(v)||k==='reel'&&!reels.some(r=>r[0]===v)||k==='logo'&&!['Show','Only','None'].includes(v)||k==='logoTone'&&v&&!isHex(v)||k==='currency'&&!isCurrency(v)||k==='language'&&!languages.some(l=>l[0]===v)||['music','basket','extras'].includes(k)&&!['On','None'].includes(v)||k==='season'&&v&&!seasons.some(s=>s[0]===v)||['week','saleEnds'].includes(k)&&v&&!isDay(v)||k==='sale'&&v&&!/^\d{1,9}(\.\d+)?$/.test(v)||k==='posted'&&!/^([1-7](,[1-7])*)?$/.test(v)||k==='cutouts'&&v&&!v.split(',').every(x=>imageKeys.includes(x))||k==='scheme'&&!/^[A-Za-z]{0,20}$/.test(v))throw Error('Invalid design setting.');
 return [k,v]
 }
 if(k==='layout'||k==='cover'){
 const v=p[k]??defaults[k];
 if(!(k==='layout'?['single','gallery']:photoKeys.map((_,i)=>String(i))).includes(v))throw Error('Invalid gallery options.');
 return [k,v]
 }
 if(imageKeys.includes(k)||k==='media'){
 const v=p[k]??defaults[k];
 if(typeof v!=='string'||v.length>650000||(imageKeys.includes(k)&&v&&!validPhoto(v))||(k==='media'&&!['auto','art','0','1','2','custom'].includes(v)))throw Error('Invalid photo.');
 return [k,v]
 }
 if(typeof p[k]!=='string'||p[k].length>20000)throw Error('A project has missing or invalid fields.');
 if($(k).tagName==='SELECT'&&![...$(k).options].some(o=>o.value===p[k]))throw Error('A project has an unknown setting.');
 return [k,reset&&['tested','review'].includes(k)?'':p[k]]
 }))}));
}
