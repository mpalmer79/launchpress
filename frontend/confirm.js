// "Is this right?": what Launchpress understood, put right before a design is made. It is shown only when there is something to
// decide: several kinds of work, or words it is not sure about. The same form opens later for a project that already exists.
let askNow=null,askText='',askProject=false,moreLooks=[];
const askTypes=[['service','Service'],['physical','Product'],['digital','Digital download']];
const askType=a=>['physical','digital'].includes(a.type)?a.type:'service';
const readNow=text=>{let first=text;try{first=setAside(text).text}catch{}const b=understand(first);b.text=text;return b};
// The first sentence of a project, with a brief that may have been corrected, as fields.
const briefProject=(text,b)=>{const was=starter(text);return {...defaults,...was,...briefFields(b,was),choices:was.choices||'',idea:text}};
const needsAsking=text=>{if(readAbroad(text))return null;const b=readNow(text);return b.ask&&!plainShop(b,parse(text))?b:null};
function askActions(b){
 const own=b.acts.map(a=>tradeOf(a.trade)?.action).filter(Boolean);
 return [...new Set([b.action,...own,'contact',...(b.acts.some(a=>askType(a)!=='service')?['shop']:[]),'consult','quote','appointment','lesson','portfolio'])].slice(0,8)
}
const askRow=(a,i)=>'<li><label><span class=hide>Activity '+(i+1)+'</span><input data-act='+i+' maxlength=90 value="'+esc(a.name)+'"></label><label><span class=hide>Kind of activity '+(i+1)+'</span><select data-type='+i+'>'+askTypes.map(([k,n])=>'<option value='+k+(askType(a)===k?' selected':'')+'>'+n+'</option>').join('')+'</select></label><button type=button class=quiet data-drop='+i+' aria-label="Remove '+esc(a.name||'this line')+'">Remove</button></li>';
function askHtml(b){
 const doubt=b.open.includes('work'),many=b.groups>1&&!askProject,plans=[['one','One website for all of it','Each kind of work gets its own clear part.'],['apart','A website for each','You get one project for each kind of work, and can switch between them. Your photos are copied to each.'],['personal','A page about me','You come first, then everything you do.']];
 return '<div class=askHead><h1 id=askNowTitle tabindex=-1>'+(b.acts.length?'Did we get this right?':'Tell us a little more.')+'</h1><p>'+(!b.acts.length?'We could not tell what you do from this. Name it below in your own words. It does not need to fit a category.':doubt?'We are not sure about all of it. Change what is wrong, then see your designs.':many?'You do more than one kind of work. Check the list, and choose how to show it.':'Change what is wrong. Your page follows.')+'</p>'+(askText?'<blockquote><span>You wrote</span>'+esc(askText.length>260?askText.slice(0,257)+'…':askText)+'</blockquote>':'')+'</div>'+
 '<div class=askGrid><fieldset class=askActs><legend>What you do or sell</legend><ul>'+b.acts.map(askRow).join('')+'</ul><button type=button data-addact'+(b.acts.length>=12?' disabled':'')+'>Add something else</button></fieldset>'+
 (many?'<fieldset class=askPlan><legend>How should it look online?</legend>'+plans.map(([k,name,note])=>'<label class=pickOne><input type=radio name=askPlan value='+k+(b.plan===k?' checked':'')+'><span><b>'+name+'</b><small>'+note+'</small></span></label>').join('')+'</fieldset>':'')+
 '<div class=askMore><label>Business or professional name <span class=opt>optional</span><input id=askName maxlength=55 value="'+esc(b.name||b.person)+'" placeholder="You can add it later"></label><label>What kind of website is it?<select id=askKind>'+Object.entries(siteKinds).map(([k,[name]])=>'<option value='+k+(b.kind===k?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label><label>What should visitors do first?<select id=askAction>'+askActions(b).map(k=>'<option value='+k+(b.action===k?' selected':'')+'>'+esc(pageActions[k][0])+'</option>').join('')+'</select></label></div></div>'
}
function paintAsk(home,focus){
 paint(home===$('askForm')?$('briefForm'):$('askForm'),'');paint(home,askHtml(askNow));if(focus)home.querySelector(focus)?.focus()
}
// What the form says now. A name someone typed over keeps its type, and an empty line goes.
function readAsk(home,keep=false){
 const acts=askNow.acts.map((a,i)=>({...a,name:home.querySelector('[data-act="'+i+'"]').value.replace(/\s+/g,' ').trim(),type:(t=>askType(a)===t?a.type:t)(home.querySelector('[data-type="'+i+'"]').value)})).filter(a=>keep||a.name),name=home.querySelector('#askName').value.trim(),kind=home.querySelector('#askKind').value,action=home.querySelector('#askAction').value,plan=home.querySelector('[name=askPlan]:checked')?.value||askNow.plan;
 const unique=acts.filter((a,i)=>!a.name||acts.findIndex(x=>sameName(x.name,a.name))===i),chose=askNow.chose||{};if(kind!==askNow.kind)chose.kind=kind;if(action!==askNow.action)chose.action=action;
 const next=briefWith({...askNow,set:[]},{acts:unique,plan,...chose});
 return {...next,chose,name:name===askNow.person?'':name,person:!name||name===askNow.person?askNow.person:askNow.person}
}
function askClick(e,home){
 const b=e.target.closest('button');if(!b||!askNow)return;
 if('addact' in b.dataset){const next=readAsk(home,true);next.acts.push({name:'',type:'service',role:'',trade:'',sure:1});askNow=next;paintAsk(home,'[data-act="'+(next.acts.length-1)+'"]')}
 else if(b.dataset.drop){const next=readAsk(home,true);next.acts.splice(+b.dataset.drop,1);askNow=briefWith({...next,set:[]},{acts:next.acts,...next.chose});paintAsk(home,'[data-addact]')}
}
// On the first page, between the sentence and the six designs.
function openAsk(b,text){
 askNow=b;askText=text;askProject=false;moreLooks=[];$('askError').textContent='';paintAsk($('askForm'));
 $('stepOne').hidden=$('stepTwo').hidden=true;$('stepAsk').hidden=false;$('welcome').scrollTop=0;$('askNowTitle').focus({preventScroll:true})
}
$('askForm').addEventListener('click',e=>askClick(e,$('askForm')));
$('askBack').onclick=()=>{$('stepAsk').hidden=true;$('stepOne').hidden=false;askNow=null;$('wIdea').focus()};
$('askDone').onclick=()=>{
 const b=readAsk($('askForm'));if(!b.acts.length){$('askError').textContent='Name at least one thing you do or sell.';$('askForm').querySelector('[data-act],[data-addact]')?.focus();return}
 askNow=b;const parts=b.plan==='apart'&&b.groups>1?briefParts(b):[b],gallery=newPhotos.length?galleryFields(defaults,newPhotos,newCover):{},made=parts.map(p=>({...briefProject(askText,p),...gallery}));
 // Each separate website is about its own work only.
 if(made.length>1)for(const [i,d] of made.entries()){d.about='';d.aboutName='';if(!b.name)d.brand=b.person||'';if(i)d.features=''}
 moreLooks=made.slice(1);$('stepAsk').hidden=true;showLooks(made[0])
};

// The first activity renamed beside the six designs: its drawing, words and trade follow the new name.
function renameAct(d,was){
 const b=readBrief(d.brief),i=b?.acts.findIndex(a=>sameName(a.n,was));if(!b||i<0)return d;
 const a=activity(d.item,isGoods({...d,item:was},was)?'sell':'offer',true),notes=readCatalog(d.catalog)||[];b.acts[i]={n:d.item,...(a?.trade?{r:a.trade,k:tradeOf(a.trade).art}:{}),...(a?.role?{o:a.role}:{})};
 return {...d,brief:JSON.stringify(b),catalog:JSON.stringify(notes.map(x=>sameName(x.n,was)?{...x,n:d.item}:x)),details:String(d.details||'').split('\n').map(x=>x.startsWith(was+': ')?d.item+x.slice(was.length):x).join('\n'),subhead:d.subhead.toLowerCase().includes(was.toLowerCase())?'':d.subhead}
}
// For a project that exists: what it says now, as a brief. The assistant reads projects through this too.
function insightOf(d){
 const saved=briefOf(d),list=products(d),b=understand(d.idea&&!d.example?d.idea:''),acts=list.map(p=>{const a=actNamed(d,p.name),was=b.acts.find(x=>sameName(x.name,p.name));return {name:p.name,type:p.kind,trade:a.r||'',role:a.o||was?.role||'',brand:a.b||was?.brand,art:a.b?a.k:undefined,cat:was?.cat,about:was?.about,sure:.95,price:p.price,unit:p.unit,term:periodUnits[p.unit]||'One time'}});
 return settle({...b,text:d.idea||'',name:d.brand&&d.brand!==saved?.person?d.brand:'',person:saved?.person||b.person,who:d.who||'',area:d.area||'',phone:d.phone||'',email:d.email||'',pay:d.pay||'',currency:d.currency,about:d.about||'',features:listOf(d.features),facts:[],social:[],acts,plan:saved?.plan||'one',set:saved?['kind','action']:[],kind:saved?.kind||'general',action:saved?.action||'contact'})
}
// Fields that change when a brief is corrected. Words the seller wrote or changed themselves always stay.
function reviseProject(d,b){
 const was=briefFields(insightOf(d)),now=briefFields(b),patch={},list=products(d),keep=new Set(['email','pay','phone','currency','social','music','basket','extras','entry','language','artKind','media','template','scheme','others','item','price','unit','term','details','catalog','features','about','aboutName']);
 for(const k of Object.keys(now))if(!keep.has(k)&&(k==='brief'||!d[k]||String(d[k])===String(was[k]))&&now[k]!==d[k])patch[k]=now[k];
 patch.brand=b.name||b.person||d.brand;
 const next=b.acts.map(a=>{const p=list.find(p=>sameName(p.name,a.name))||(a.was&&list.find(p=>sameName(p.name,a.was)));return p?{...p,name:a.name,kind:askType(a)}:{name:a.name,price:'',unit:'',url:'',description:tradeOf(a.trade)?.about&&askType(a)==='service'?tradeOf(a.trade).about:'',facts:'',group:'',kind:askType(a),featured:false,photo:'',cut:false,included:'',choices:''}});
 return {...patch,...writeProducts(d,next)}
}
function openBrief(){
 const d=fields();if(!studio(d))return;askProject=true;askText=d.idea||'';askNow=insightOf(d);askNow.acts=askNow.acts.map(a=>({...a,was:a.name}));$('briefNote').textContent='';paintAsk($('briefForm'));$('briefBox').showModal();$('briefForm').querySelector('h1').focus()
}
$('briefForm').addEventListener('click',e=>askClick(e,$('briefForm')));
$('briefSave').onclick=()=>{
 const b=readAsk($('briefForm'));if(!b.acts.length){$('briefNote').textContent='Name at least one thing you do or sell.';return}
 const list=b.acts.map(a=>a.name).find(n=>productIssues(fields(),{name:n,price:'',url:''}).length);if(list){$('briefNote').textContent='Use a name without a price or web address in “'+list+'”.';return}
 putFields(reviseProject(fields(),b));$('briefBox').close();$('status').textContent='Your page follows what you do. Words you wrote yourself stayed. Undo takes it back.'
};
$('briefCancel').onclick=()=>$('briefBox').close();
$('briefOpen').onclick=openBrief;
