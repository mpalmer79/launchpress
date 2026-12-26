// Fields added with the designs. Projects saved before them have no template and stay on the 1.7 page, called Classic.
const pageDefaults={template:'Classic',scheme:'',accent:'#6042ef',artKind:'auto',unit:'',subhead:'',benefits:'',about:'',aboutName:'',questionB:'',answerB:'',questionC:'',answerC:'',closing:'',opening:'Photo'};
const defaults={...styleDefaults,...pageDefaults,media:'auto',picture:'',pictureB:'',pictureC:'',cover:'0',layout:'gallery',delivery:'',policy:'',goal:'5000',fee:'0',fixed:'0',variable:'0',overhead:'0',orders:'50',review:'',tested:''};
ids.push(...Object.keys(defaults));
let originalIdea="",projects=[],active=0,revision='',conflict=false;
function persist(d){
 d.sales=projects[active]?.sales||[];projects[active]=d;
 $('project').options[active].textContent=(active+1)+' · '+(d.brand||'Untitled');
 try{
 if(conflict||(localStorage.getItem(store('press2'))||'')!==revision){conflict=true;$('save').textContent='Another tab changed your projects. Back up this tab before reloading.';return}
 const data=JSON.stringify({projects,active});
 localStorage.setItem(store('press2'),data);revision=data;
 $('save').textContent='✓ Saved in this browser';
 }catch{$('save').textContent='Unsaved • Export a backup'}
}
function openProject(index){
 resetSales();active=index;originalIdea=projects[index].idea||"";
 $('project').replaceChildren(...projects.map((p,i)=>new Option((i+1)+' · '+(p.brand||'Untitled'),i)));
 $('project').value=index;
 $('status').textContent='';
 fill({...defaults,...projects[index]});
 syncChecks()
}
function addProject(d){projects.push({...defaults,...d});openProject(projects.length-1)}
$('project').onchange=e=>openProject(+e.target.value);
const blank=()=>({...Object.fromEntries(ids.map(k=>[k,''])),...defaults,term:'One time',theme:$('theme').options[0].value});
$('add').onclick=()=>{addProject(blank());$('idea').focus()};
$('removeProject').onclick=()=>{
 if(conflict||revision!==(localStorage.getItem(store('press2'))||'')){$('status').textContent='Another tab changed your projects. Back up this tab before reloading.';return}
 const p=projects[active],count=p.sales?.length||0;
 if(!confirm('Delete "'+(p.brand||'Untitled')+'"'+(count?' and its '+count+' order record(s)':'')+' from this browser? This cannot be undone. Any cloud copy keeps it until you save to the cloud again.'))return;
 projects.splice(active,1);if(!projects.length)projects.push(blank());
 openProject(Math.min(active,projects.length-1));$('status').textContent='Project deleted.'
};
$('duplicate').onclick=()=>{let d=fields();addProject({...d,brand:d.brand.slice(0,48)+' copy',pay:'',review:'',tested:''});$('status').textContent='Copy created. Add a checkout link for this offer.'};
$('backup').onclick=()=>download('launchpress-projects.json',JSON.stringify({format:'launchpress2',projects},null,2),'application/json');
$('restore').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;
 try{
 if(f.size>10000000)throw Error();
 let data=JSON.parse(await f.text());
 if(data.format!=='launchpress2'||!Array.isArray(data.projects)||!data.projects.length||data.projects.length>500)throw Error();
 let entries=parseProjects(data);
 let start=projects.length;projects.push(...entries);openProject(start);
 $('status').textContent=entries.length+' imported. Verify all payment destinations before sharing.'
 }catch{$('status').textContent='Choose a valid Launchpress backup under 10 MB.'}
 e.target.value=''
};
function syncChecks(){for(let k of ['review','tested'])$(k+'Box').checked=$(k).value==='yes'}
for(let k of ['review','tested'])$(k+'Box').onchange=e=>{$(k).value=e.target.checked?'yes':'';render()};
for(let k of ids)if(!['goal','fee','fixed','variable','overhead','orders','review','tested','idea'].includes(k)){
 $(k).addEventListener('input',()=>{
 $('review').value='';$('tested').value='';
 if(['term','price','item'].includes(k)&&$('pay').value){$('pay').value='';$('status').textContent='Offer changed. Reconnect the matching payment link.'}
 syncChecks();render()
 })
}
for(const k of ['goal','fee','fixed','variable','overhead','orders'])$(k).addEventListener('input',render);
function economics(d,price=+d.price){
 let period=d.term==='Yearly'?12:1;
 let contribution=Math.round((price*(1-d.fee/100)-d.fixed-d.variable)*100)/100;
 let count=contribution>0?Math.ceil((+d.goal + +d.overhead)*period/contribution-1e-9):null;
 return {count,contribution,net:d.orders*contribution/period-d.overhead,gross:d.orders*price/period}
}
const usd=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD'});
function plan(d){
 const tasks=[['Offer and price',d.item&&d.brand&&d.price&&$('price').validity.valid],['Audience and contents',d.who&&d.features],['Delivery and refund terms',d.delivery&&d.policy],['Order method',link(d)&&$('email').validity.valid],['Reviewed public wording',d.review==='yes'],['Tested exported order flow',d.tested==='yes']];
 let done=tasks.filter(t=>t[1]).length;
 $('checklist').innerHTML='<div class=row><b>Launch checklist</b><b>'+done+'/6</b></div><progress max="6" value="'+done+'"></progress>'+tasks.map(([label,ok])=>'<div class="task '+(ok?'ok':'')+'">'+(ok?'✓':'○')+' &nbsp;'+label+'</div>').join('');
 $('score').textContent=done+'/6';
 let output=$('results');
 if(['price','goal','fee','fixed','variable','overhead','orders'].some(k=>!d[k]||!$(k).validity.valid||!Number.isFinite(+d[k])||+d[k]>1e9)){
 output.textContent='Enter a price and valid costs to compare scenarios.';return}
 let a=economics(d),one=d.term==='One time',unit=one?'sales per month':'active subscribers';
 $('volume').textContent=one?'Sales per month':'Active subscribers';
 output.innerHTML='<div class="metric"><small>Estimated monthly profit before tax</small><strong>'+usd(a.net)+'</strong><span>'+usd(a.gross)+' gross • '+usd(a.contribution)+' per payment after variable costs</span></div><h3>Price comparison</h3><small>To earn '+usd(d.goal)+' per month after modeled costs</small><table><thead><tr><th>Price</th><th>Required '+unit+'</th></tr></thead><tbody>'+[.8,1,1.2].map(m=>{let price=Math.round(d.price*m*100)/100,b=economics(d,price);return '<tr><td>'+usd(price)+(m===1?' • Current':'')+'</td><td>'+(b.count===null?'No positive margin':b.count.toLocaleString('en-US'))+'</td></tr>'}).join('')+'</tbody></table><small>'+(d.term==='Yearly'?'Annual payments and per-payment costs are spread over 12 months. ':'')+'Assumes steady volume. Enter actual fees and costs. Estimates exclude taxes and any expenses omitted above.</small>'
}
$('plan').onclick=()=>{tab='plan';render()};
function panels(d){
 let selling=tab==='sales';$('sales').hidden=!selling;$('manage').className=selling?'on':'';
 if(selling){
 for(let k of ['planner','stage','phone','download'])$(k).hidden=true;
 for(let k of ['plan','web','ads'])$(k).className='';
 $('notice').textContent='Manual records only. Payments, refunds and email delivery happen outside Launchpress.';
 paintSales();return true
 }
 let show=tab==='plan';$('planner').hidden=!show;$('stage').hidden=show;$('download').hidden=show;$('plan').className=show?'on':'';
 if(show){$('web').className=$('ads').className='';$('phone').hidden=true;$('notice').textContent='Planning inputs and checklist stay private. Delivery and refund text appear on your storefront.'}
 plan(d);return show
}
let old;
try{revision=localStorage.getItem(store('press2'))||'';let data=JSON.parse(revision||'null');if(data){projects=data.projects;active=data.active}else old=JSON.parse(localStorage.getItem(store('press1')))}catch{conflict=true}
const sample={idea:samples[0],...parse(samples[0])};
const isSample=p=>!p.sales?.length&&ids.every(k=>(p[k]??defaults[k]??'')===(sample[k]??defaults[k]??''));
if(!projects.length)projects=[old||sample];
openProject(active);
// Projects saved while signed out, or before 1.7, have no owner. Ask before attaching them to an account.
let legacy=[];
if(account)try{legacy=(JSON.parse(localStorage.getItem('press2')||'null')?.projects||[]).filter(p=>!isSample(p))}catch{}
$('legacy').hidden=!legacy.length;
$('legacyInfo').textContent='This browser has '+legacy.length+' project(s) that are not linked to an account. Add them only if they are yours.';
$('skipLegacy').onclick=()=>{$('legacy').hidden=true};
$('adoptLegacy').onclick=()=>{
 const raw=localStorage.getItem('press2'),before=projects;
 if(conflict||!raw)return;
 localStorage.removeItem('press2');
 const keep=projects.length===1&&isSample(projects[0])?[]:projects;
 projects=[...keep,...legacy.map(p=>({...defaults,...p}))];openProject(keep.length);
 if(revision!==JSON.stringify({projects,active})){
 projects=before;localStorage.setItem('press2',raw);openProject(0);
 $('status').textContent='Not enough browser storage to add these projects. Delete or back up some first.';return
 }
 const recovery=localStorage.getItem('pressRecovery');
 if(recovery&&!localStorage.getItem(store('pressRecovery')))try{localStorage.removeItem('pressRecovery');localStorage.setItem(store('pressRecovery'),recovery)}catch{}
 localStorage.removeItem('pressCloudVersion');
 $('status').textContent=legacy.length+' project(s) added to this account.';legacy=[];$('legacy').hidden=true
};
function parseProjects(data,reset=true){return data.projects.map(p=>({sales:validateSales(p.sales),...Object.fromEntries(ids.map(k=>{
 if(Object.hasOwn(styleDefaults,k)){
 const v=p[k]??styleDefaults[k];
 if(typeof v!=='string'||v.length>450||(['paper','typeInk'].includes(k)&&!/^#[0-9a-f]{6}$/i.test(v))||($(k).tagName==='SELECT'&&![...$(k).options].some(o=>o.value===v)))throw Error('Invalid design setting.');
 return [k,v]
 }
 if(Object.hasOwn(pageDefaults,k)){
 const v=p[k]??pageDefaults[k];
 if(typeof v!=='string'||v.length>2000||k==='accent'&&!isHex(v)||k==='template'&&v!=='Classic'&&!Object.hasOwn(designs,v)||k==='artKind'&&!['auto','shape',...kinds.map(x=>x[0])].includes(v)||k==='opening'&&!['Photo','Split','Headline'].includes(v)||k==='scheme'&&!/^[A-Za-z]{0,20}$/.test(v))throw Error('Invalid design setting.');
 return [k,v]
 }
 if(k==='layout'||k==='cover'){
 const v=p[k]??defaults[k];
 if(!(k==='layout'?['single','gallery']:['0','1','2']).includes(v))throw Error('Invalid gallery options.');
 return [k,v]
 }
 if(photoKeys.includes(k)||k==='media'){
 const v=p[k]??defaults[k];
 if(typeof v!=='string'||v.length>650000||(photoKeys.includes(k)&&v&&!/^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(v))||(k==='media'&&!['auto','art','0','1','2','custom'].includes(v)))throw Error('Invalid photo.');
 return [k,v]
 }
 if(typeof p[k]!=='string'||p[k].length>20000)throw Error('A project has missing or invalid fields.');
 if($(k).tagName==='SELECT'&&![...$(k).options].some(o=>o.value===p[k]))throw Error('A project has an unknown setting.');
 return [k,reset&&['tested','review'].includes(k)?'':p[k]]
 }))}));
}
