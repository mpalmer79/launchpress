// The Launch Assistant's panel: beside the work on wide screens, over it on small ones. advisor.js finds the answers, this
// draws them and carries out what someone presses. It reads the open project only, sends nothing and saves nothing.
// A suggestion changes the project only after someone has read it and pressed Apply, as one step that Undo takes back.
let coachOn=false,coachShop=null,coachBack=null,coachChange=0,coachTalk={key:'',list:[],memo:undefined};
// The parts that hold a conversation come with the first opening, so the first page does not wait for them. Without them the
// assistant still answers its known questions.
let coachParts=null;
const coachHelp=()=>coachParts??=typeof talk==='function'?Promise.resolve():(document.body.dataset.helper||'').split(' ').filter(Boolean).reduce((wait,name)=>wait.then(()=>new Promise((done,fail)=>{const el=document.createElement('script');el.src=name;el.onload=done;el.onerror=fail;document.head.append(el)})),Promise.resolve()).catch(()=>{coachParts=null});
// The areas to start from come right after the first sentence, above what the project still needs.
const coachWelcome=x=>{const a=inWorkWords(adviceWelcome(x),x.d),at=a.blocks.findIndex(b=>!['p','brand'].includes(b.t));return typeof talk==='function'?{...a,blocks:at<0?[...a.blocks,{t:'starts'}]:[...a.blocks.slice(0,at),{t:'starts'},...a.blocks.slice(at)]}:a};
const coachWide=()=>typeof matchMedia!=='function'||matchMedia('(min-width:1100px)').matches;

// What the assistant looks at: an example someone opened, the project being worked on, or on the first page the last one.
const coachAt=()=>viewNow()&&!(launchOpen&&launchStarting)?active:lastWork();
function coachProject(){
 if(coachShop)return coachShop.d;
 const i=coachAt();if(i<0||!projects[i])return null;
 const {sales:_,...d}=i===active&&viewNow()?fields():{...blank(),...projects[i]};
 return d.brand||d.item||d.launchStep?d:null
}
// Another project, another example or a project loaded in the same place: each starts a conversation of its own.
const coachKey=()=>coachShop?'example '+coachShop.name:coachProject()?coachAt()+' '+openings:'none';
const coachPlace=()=>coachShop?'example':!viewNow()?'home':launchOpen?launchStarting?'home':launchSteps[(+fields().launchStep||1)-1].key:tab;
const coachOptions=()=>({place:coachPlace(),example:coachShop?.name||''});
const coachView=()=>adviceContext(coachProject(),coachOptions());

// Opening, closing and staying out of the way.
function openCoach(from,ask=''){
 const start=()=>{
 if(!coachOn){coachOn=true;coachBack=from||document.activeElement;$('coach').hidden=false;document.body.classList.add('coaching')}
 placeCoach();followCoach(true);if(ask)askCoach(ask);else $(coachWide()?'coachAsk':'coachClose').focus({preventScroll:true}) // A phone's keyboard would hide half of it.
 };
 // Sample photos count in the score, so the numbers wait for them.
 // The rest of the assistant comes in the meantime, and adds the areas to start from once it is there.
 samplesDone?start():withSamples(start);if(typeof talk!=='function')coachHelp().then(()=>followCoach())
}
function closeCoach(focus=true){
 if(!coachOn)return;coachOn=false;$('coach').hidden=true;document.body.classList.remove('coaching');coverCoach(false);if(!$('shopView').open)coachShop=null;
 later(()=>{fitPage();fitLaunch()});if(focus&&coachBack?.isConnected)coachBack.focus?.({preventScroll:true});coachBack=null
}
// On small screens the panel covers the work, so the work behind it takes no focus until the panel goes.
let coachHeld=null;
function coverCoach(on){
 const behind=[$('shell'),$('launch'),$('welcome'),...['shopBar','shopStage','shopFoot'].map(c=>$('shopView').querySelector('.'+c+',#'+c)).filter(Boolean)];
 if(on&&!coachHeld){coachHeld=behind.map(el=>[el,el.inert]);for(const el of behind)el.inert=true}
 else if(!on&&coachHeld){for(const [el,was] of coachHeld)el.inert=was;coachHeld=null}
 $('coach').setAttribute('role',on?'dialog':'complementary');if(on)$('coach').setAttribute('aria-modal','true');else $('coach').removeAttribute?.('aria-modal')
}
// Between the bars of whatever is open, so their buttons stay free.
function placeCoach(){
 if(!coachOn)return;
 const home=$('shopView').open?$('shopView'):document.body,box=$('coach');if(box.parentNode!==home)home.append(box);
 const [top,end]=$('shopView').open?['.shopBar','.shopFoot']:launchOpen?['.lTop','#lFoot']:!$('welcome').hidden?[]:['#topbar'],high=q=>q&&document.querySelector(q)?.offsetHeight||0;
 box.style.setProperty?.('--top',high(top)+'px');box.style.setProperty?.('--end',high(end)+'px');coverCoach(!coachWide());
 later(()=>{fitPage();fitLaunch()})
}
// Called after every change to the project or the view.
function followCoach(now=false){
 if(!coachOn)return;
 if(coachShop&&!coachShop.loose&&!$('shopView').open||coachShop?.loose&&viewNow())coachShop=null;
 if(!now&&followCoach.waiting)return;followCoach.waiting=true;
 const go=()=>{
 followCoach.waiting=false;if(!coachOn)return;
 const x=coachView(),key=coachKey();
 if(coachTalk.key!==key){coachTalk={key,list:[],memo:undefined};$('coachTalk').replaceChildren();coachAdd('',coachWelcome(x))}
 else{
 // What is still true is drawn again. A draft someone may be editing stays as it is.
 const last=coachTalk.list.at(-1);
 if(last&&!last.held&&!last.a.talk){const a=last.a.key==='welcome'?coachWelcome(x):advise('',x.d,{...coachOptions(),key:last.a.key,product:last.a.product,turn:last.a.turn,kind:last.a.kind});if(last.a.key&&JSON.stringify(a)!==JSON.stringify({...last.a,memo:undefined})){last.a=a;coachDraw(last,x)}}
 for(const m of coachTalk.list)for(const el of m.el.querySelectorAll('[data-live]'))paint(el,coachLive(x,m.a.blocks[+el.dataset.live]))
 }
 coachHead(x)
 };
 now?go():later(go)
}

// Drawing. Every word goes through esc(): questions, project text and answers alike.
const coachIcon=path=>'<svg class=ic viewBox="0 0 24 24" aria-hidden=true><path d="'+path+'"/></svg>';
const coachRing=score=>'<svg class=coRing viewBox="0 0 120 120" aria-hidden=true><circle cx=60 cy=60 r=52 /><circle cx=60 cy=60 r=52 pathLength=100 stroke-dasharray="'+score+' 100" class=on /></svg>';
const coachPaths={field:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',product:'M12 3l8 4v10l-8 4-8-4V7zM4 7l8 4 8-4M12 11v10',add:'M12 5v14M5 12h14',step:'M9 6l6 6-6 6',ask:'M5 5h14v10H10l-5 4z',tab:'M4 5h16v14H4zM4 9h16',try:'M8 5l11 7-11 7z',preview:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9.5v5M9.5 12h5',export:'M12 4v11M7 11l5 5 5-5M5 20h14',start:'M7 17L17 7M9 7h8v8',resume:'M8 5l11 7-11 7z',examples:'M4 6h7v12H4zM13 6h7v12h-7z',template:'M8 8h12v12H8zM4 16V4h12'};
function coachHead(x){
 const l=x.d&&look(x.d),next=x.r?.next[0];
 paint($('coachMark'),coachRing(x.r?x.r.score:0)+'<i>↗</i>');
 $('coachAbout').textContent=x.d?(x.example?'Fictional example: ':'Looking at ')+x.name:'Your guide from idea to launch';
 paint($('coachState'),x.d?'<strong>'+x.r.score+'%</strong><span><b>launch-ready</b>'+(next&&!x.example?'<button type=button data-key=next data-do=\''+esc(JSON.stringify(adviceGo(x,next)))+'\'>Next: '+esc(lowerFirst(adviceGo(x,next).label))+'</button>':coachShop?.loose?'<button type=button data-key=leave data-leave>Leave this example</button>':'<small>'+(x.example?'Scored like any other shop':'Everything is done')+'</small>')+'</span><span class=coDots aria-hidden=true>'+[l.accent,l.pop,l.soft,l.ink].map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>':'');
 $('coachState').hidden=!x.d;$('coachNew').hidden=coachTalk.list.length<2;
 const last=coachTalk.list.at(-1),chips=last?.a.key==='welcome'?adviceWelcome(x).chips:last?.a.chips||[];
 paint($('coachChips'),chips.map((k,i)=>k.ask?'<button type=button data-key="s'+i+'" data-say="'+esc(k.ask)+'">'+esc(k.ask)+'</button>':'<button type=button data-key="c'+k+'" data-ask='+k+'>'+esc(adviceAsk(k))+'</button>').join(''))
}
const coachButton=(go,cls='')=>'<button type=button'+(cls&&' class="'+cls+'"')+' data-do=\''+esc(JSON.stringify(go))+'\'>'+coachIcon(coachPaths[go.do]||coachPaths.step)+'<span>'+esc(go.label)+'</span></button>';
// An example cannot be edited, so only what works there is offered.
const coachCan=(x,go)=>go&&(!x.example||['ask','examples','start'].includes(go.do));
const coachThumb=(x,at)=>{const p=x.list[at];return p?productArt(x.d,at||p.photo?p:{...p,photo:photoSource(x.d),cut:isCut(x.d,photoSource(x.d))}):''};
const coachTask=(x,m)=>'<li'+(m.done?' class=ok':'')+'><i aria-hidden=true>'+(m.done?coachIcon(launchIcons.check):'')+'</i><div><b>'+esc(m.label)+(m.done?'<span class=hide>, done</span>':'')+'</b>'+(m.done||!m.why?'':'<small>'+esc(m.why)+'</small>')+(!m.done&&coachCan(x,m.go)?coachButton(m.go,'link'):'')+'</div>'+(m.done?'':'<em>+'+m.points+'</em>')+'</li>';
function coachLive(x,b){
 if(!x.r||!b)return '';
 if(b.t==='score')return '<div class=coScore>'+coachRing(x.r.score)+'<strong>'+x.r.score+'%</strong><ul>'+x.r.groups.map(g=>'<li><span>'+esc(g.name)+'</span><b>'+g.percent+'%</b><progress max=100 value='+g.percent+' aria-label="'+esc(g.name)+'"></progress></li>').join('')+'</ul></div>';
 if(b.t==='checklist')return x.r.groups.map(g=>'<details'+(g===x.r.groups.find(y=>y.missing.length)?' open':'')+' class=coGroup><summary><span>'+esc(g.name)+'</span><b>'+g.done.length+' of '+(g.done.length+g.missing.length)+'</b></summary><ul class=coTodo>'+[...g.missing.map(m=>adviceTask(x,m)),...g.done.map(m=>adviceTask(x,m,true))].map(m=>coachTask(x,m)).join('')+'</ul></details>').join('');
 return '<ul class=coTodo>'+b.items.map(m=>coachTask(x,adviceTask(x,m,x.r.done.some(y=>y.id===m.id)))).join('')+'</ul>'
}
const coachPalette=b=>'<span class=coSwatch style="background:'+b.colors[0]+';color:'+b.colors[1]+';font:'+b.weight+' 19px/1 '+esc('"'+b.head+'"')+',serif">Aa<i style="background:'+b.colors[2]+'"></i><i style="background:'+b.colors[4]+'"></i><i style="background:'+b.colors[3]+'"></i></span>';
// A change waiting for a yes. `m.changes` keeps what each button would do.
function coachOffer(m,change){m.changes.push(change);return m.changes.length-1}
const coachBlocks={
 p:(x,b)=>'<p>'+esc(b.text)+'</p>',h:(x,b)=>'<h4>'+esc(b.text)+'</h4>',note:(x,b)=>'<p class=coNote>'+esc(b.text)+'</p>',
 list:(x,b)=>(b.title?'<h4>'+esc(b.title)+'</h4>':'')+'<'+(b.number?'ol':'ul')+' class=coList>'+b.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</'+(b.number?'ol':'ul')+'>',
 found:(x,b)=>'<ul class=coFound>'+b.items.map(i=>'<li class='+(i.ok?'ok':'open')+'><i aria-hidden=true>'+(i.ok?coachIcon(launchIcons.check):'!')+'</i><div><span class=hide>'+(i.ok?'Fine: ':'To do: ')+'</span>'+esc(i.text)+(coachCan(x,i.go)?coachButton(i.go,'link'):'')+'</div></li>').join('')+'</ul>',
 acts:(x,b)=>{const list=b.items.filter(g=>coachCan(x,g));return list.length?'<div class=coActs>'+list.map(g=>coachButton(g)).join('')+'</div>':''},
 goods:(x,b)=>'<ul class=coGoods>'+b.items.filter(g=>x.list[g.at]).map(g=>'<li>'+(x.example?'<div>':'<button type=button data-do=\''+esc(JSON.stringify(goProduct(g.at,'')))+'\'><span class=hide>Edit </span>')+'<span class=thumb>'+coachThumb(x,g.at)+'</span><span><b>'+esc(g.name)+'</b><small>'+esc(g.note||'')+'</small></span>'+(x.example?'</div>':'</button>')+'</li>').join('')+'</ul>',
 brand:(x,b)=>'<div class=coBrand style="background:'+b.colors[0]+';color:'+b.colors[1]+'"><img src="'+logoSrc(x.d,96)+'" alt=""><div><strong style="font:'+b.weight+' 24px/1.1 '+esc('"'+b.head+'"')+',serif">'+esc(b.name)+'</strong>'+(b.line?'<span>'+esc(b.line)+'</span>':'')+'</div><div class=coBar aria-hidden=true>'+[2,4,3,1].map(i=>'<i style="background:'+b.colors[i]+'"></i>').join('')+'</div></div>',
 palettes:(x,b,m)=>'<ul class=coPalettes>'+b.items.map(p=>'<li>'+coachPalette(p)+'<b>'+esc(p.name)+'</b>'+(p.now||!x.d||x.example?'':'<button type=button data-review='+coachOffer(m,{label:'Colors: '+p.name,patch:{scheme:p.scheme,accentB:''},was:'the colors you have now',colors:p.colors})+' aria-label="Use the colors '+esc(p.name)+'">Use</button>')+'</li>').join('')+'</ul>',
 groups:(x,b)=>'<ul class=coGroups>'+b.items.map(g=>'<li><b>'+esc(g.name)+'</b><div>'+g.list.map(n=>{const at=x.list.findIndex(p=>sameName(p.name,n));return '<span class=thumb title="'+esc(n)+'">'+coachThumb(x,at)+'</span>'}).join('')+'</div><small>'+esc(g.list.join(', '))+'</small></li>').join('')+'</ul>',
 offer:(x,b,m)=>x.example?'':'<div class=coOffer>'+(b.colors?'<span class=coBar aria-hidden=true>'+b.colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>':'')+'<b>'+esc(b.label)+'</b><button type=button data-review='+coachOffer(m,{...b})+'>Review change</button></div>',
 kinds:(x,b)=>'<div class=coKinds>'+b.items.map(k=>{const c=categoryOf(k);return '<button type=button data-kind='+k+'><img src="'+sampleSrc(c.photo)+'" alt=""><b>'+esc(c.name)+'</b></button>'}).join('')+'</div>',
 shops:()=>'<div class=coShops>'+shopButtons().map((s,i)=>'<button type=button data-shopat='+i+'><img src="'+(s.closest('article')?.querySelector('.window img,.pocket img')?.getAttribute('src')||'')+'" alt=""><b>'+esc(s.dataset.name)+'</b><small>Fictional example</small></button>').join('')+'</div>',
 starts:()=>'<h4>What would you like to work on?</h4><div class=coStarts role=group aria-label=Topics>'+talkStarts.map(([name],i)=>'<button type=button data-start='+i+' aria-expanded=false>'+esc(name)+'</button>').join('')+'</div><div class="coChips coMore" hidden></div>',
 topics:()=>[...new Set(adviceQuestions.map(q=>q.area))].filter(a=>a!=='Small talk').map((a,i)=>'<details class=coGroup'+(i?'':' open')+'><summary><span>'+(a==='Limits'?'What I cannot do':esc(a))+'</span></summary><div class=coChips>'+adviceQuestions.filter(q=>q.area===a).map(q=>'<button type=button data-ask='+q.key+'>'+esc(q.ask)+'</button>').join('')+'</div></details>').join(''),
 phases:(x,b)=>'<ol class=coPhases>'+b.items.map(p=>'<li><b>'+esc(p.name)+'</b><ul class=coList>'+p.list.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul></li>').join('')+'</ol>',
 week:(x,b)=>'<div class=coWeek>'+b.items.map(p=>'<details class=coGroup><summary><i aria-hidden=true>'+p.day+'</i><span>Day '+p.day+': '+esc(p.name)+'</span></summary><p class=coText>'+esc(p.text)+'</p><button type=button data-copytext>Copy</button></details>').join('')+'</div>',
 copy:(x,b,m)=>coachDraft(x,{...b,options:b.options||[b.text],label:b.title,free:true},m),
 draft:(x,b,m)=>coachDraft(x,b,m)
};
const coachTokens=/\[[^\]\n]{2,}\]/;
function coachDraft(x,b,m){
 const n=coachOffer(m,{...b}),id='draft'+(++coachChange),field=b.apply?.field,far=field&&x.d&&!studio(x.d)&&$(field).closest?.('.studioOnly'),most=field?$(field).maxLength:descriptionRoom,at=b.at??-1;
 const now=!b.apply||!x.d?'':field?x.d[field]:x.list.find(p=>sameName(p.name,b.apply.product))?.description;
 return '<div class=coDraft data-change='+n+'>'+(at>=0?'<span class=thumb>'+coachThumb(x,at)+'</span>':'')+'<label for='+id+'>'+esc(b.label)+(b.free?'':' <small>draft</small>')+'</label>'+(now?'<p class=coNow><b>Now:</b> '+esc(now)+'</p>':'')+(b.options.length>1?'<div class=coChips role=group aria-label="Versions">'+b.options.map((o,i)=>'<button type=button data-option='+i+' aria-pressed='+!i+'>'+(i+1)+'</button>').join('')+'</div>':'')+'<textarea id='+id+' rows='+(b.rows||(b.free&&b.edit?6:2))+(b.free||!(most>0)?'':' maxlength='+most)+'>'+esc(b.options[0]||'')+'</textarea>'+(b.note?'<small>'+esc(b.note)+'</small>':'')+'<div class=coActs>'+(b.free||x.example||far?'':'<button type=button class=primary data-review='+n+'>Review and apply</button>')+'<button type=button data-copydraft>Copy</button></div>'+(far?'<small>This page uses the Classic design, which has no place for it. Pick another design first.</small>':'')+'</div>'
}
function coachDraw(m,x){
 m.changes=[];m.held=m.a.blocks.some(b=>['draft','copy','offer','palettes'].includes(b.t));
 m.el.innerHTML=(m.q?'<p class=coQ><span class=hide>You asked: </span>'+esc(m.q)+'</p>':'')+'<div class=coA tabindex=-1><span class=hide>Launch Assistant: </span>'+m.a.blocks.map((b,i)=>['score','checklist','todo'].includes(b.t)?'<div data-live='+i+'>'+coachLive(x,b)+'</div>':coachBlocks[b.t](x,b,m)).join('')+(x.example&&m.a.key&&m.a.key!=='welcome'?'<div class=coActs>'+coachButton({do:'template',label:'Use This Template'})+'</div>':'')+'</div>';
}
function coachAdd(q,a){
 const m={q,a,el:document.createElement('div'),changes:[],held:false};m.el.className='coMsg';coachTalk.list.push(m);
 // A long talk keeps its last answers. Nothing of it is saved.
 if(coachTalk.list.length>30)coachTalk.list.shift().el.remove();
 $('coachTalk').append(m.el);coachDraw(m,coachView());return m
}
function askCoach(key,{text='',product=-1,kind=''}={}){
 const x=coachView(),last=coachTalk.list.at(-1)?.a;
 const more={...coachOptions(),last:last?.key&&last.key!=='welcome'?last:null},a=!key&&typeof talk==='function'?talk(text,x.d,more,coachTalk.memo):advise(text,x.d,{...more,key,product,kind});
 if(a.memo)coachTalk.memo=a.memo;else if(key&&coachTalk.memo)coachTalk.memo={...coachTalk.memo,topic:key};
 const m=coachAdd(text||adviceAsk(key),a);
 coachHead(x);$('coachSaid').textContent=a.blocks.filter(b=>b.t==='p').map(b=>b.text).join(' ');
 for(const t of m.el.querySelectorAll?.('textarea')||[])growText(t,320);
 const box=$('coachTalk');box.scrollTop=m.el.offsetTop-box.offsetTop-8;return m
}

// Changing the project, after a yes. Returns what went wrong, or ''.
function applyCoach(change,text){
 if(coachShop)return 'This is an example. Use it as a template first.';
 const at=coachAt();if(at<0)return 'Open a project first.';if(coachTalk.key!==coachKey())return 'Another project is open now. Ask again.';
 if(at!==active){openProject(at);coachTalk.key=coachKey()}
 if(launchOpen&&!launchStarting&&!settleProduct())return 'Finish or cancel the product you have open first.';
 const d=fields(),list=products(d),words=String(text??'').trim();let patch=change.patch;
 if(change.apply){
 if(!words)return 'There is nothing to apply yet.';
 if(coachTokens.test(words))return 'Fill in the parts in [brackets] first, or take them out.'
 }
 if(change.apply?.field==='price'&&!goodPrice(words))return priceHelp;if(change.apply?.field==='email'&&!emailOK(words))return 'Check the email address, such as hello@example.com.';
 if(change.apply?.field){const el=$(change.apply.field);if(el.maxLength>0&&words.length>el.maxLength)return 'That is too long. Keep it under '+el.maxLength+' characters.';patch={[change.apply.field]:el.tagName==='INPUT'?words.replace(/\s+/g,' '):words}}
 // Only the box that holds these words is written, so a page without the guide's extra notes keeps its exact look.
 if(change.apply?.product){
 const p=list.find(p=>sameName(p.name,change.apply.product));if(!p)return 'That product is no longer there.';if(words.length>descriptionRoom)return 'Keep the description under '+descriptionRoom+' characters.';
 p.description=words;const bad=listIssue(list);if(bad)return bad;patch={details:writeProducts(d,list).details}
 }
 if(change.groups){for(const g of change.groups)for(const n of g.list){const p=list.find(p=>sameName(p.name,n));if(p)p.group=[p.group,g.name].filter(Boolean).join(', ')}const bad=listIssue(list);if(bad)return bad;patch={collections:writeProducts(d,list).collections}}
 if(change.feature){const p=list.find(p=>sameName(p.name,change.feature));if(!p)return 'That product is no longer there.';if(list.filter(p=>p.featured).length>=mostFeatured)return 'Up to three products can be featured. Take one off first.';p.featured=true;patch={catalog:writeProducts(d,list).catalog}}
 if(Object.keys(patch).every(k=>patch[k]===d[k]))return 'Your project already says that.';
 putFields(patch);return ''
}
function reviewCoach(b,m){
 const n=+b.dataset.review,change=m.changes[n],card=b.closest('.coDraft,.coOffer')||b.closest('.coPalettes'),text=card.querySelector('textarea')?.value;
 card.parentNode.querySelector('.coAsk')?.remove();
 const box=document.createElement('div'),d=coachProject(),now=change.apply?.field?d[change.apply.field]:change.apply?products(d).find(p=>sameName(p.name,change.apply.product))?.description:change.was;
 box.className='coAsk';box.setAttribute('role','group');box.setAttribute('aria-label','Confirm the change');
 box.innerHTML='<b>Change your project?</b><dl><dt>'+esc(change.label)+'</dt><dd>'+(change.apply?'<ins>'+esc(text.trim()||'Nothing')+'</ins>':change.colors?'<span class=coBar aria-hidden=true>'+change.colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>':change.groups?esc(change.groups.map(g=>g.name+': '+g.list.join(', ')).join('. ')):'It moves to the top of your shop.')+'</dd><dt>Replaces</dt><dd>'+esc(now||'Nothing. This is empty now.')+'</dd></dl>'+(d.review==='yes'||d.tested==='yes'?'<small>Your last checks will need to be ticked again, because the page changes.</small>':'')+'<div class=coActs><button type=button class=primary data-yes='+n+'>Apply to my project</button><button type=button data-no>Keep editing</button></div><p class=coErr role=alert></p>';
 box.from=b;box.text=text;card.after(box);box.querySelector('[data-yes]').focus({preventScroll:true});box.scrollIntoView({block:'nearest'})
}
function confirmCoach(b,m){
 const box=b.closest('.coAsk'),change=m.changes[+b.dataset.yes],bad=applyCoach(change,box.text);
 if(bad){box.querySelector('.coErr').textContent=bad;return}
 const place=past.length,mark=past.at(-1);box.className='coAsk done';box.innerHTML='<b role=status tabindex=-1>'+coachIcon(launchIcons.check)+'Applied. '+esc(change.label)+' is updated.</b><div class=coActs><button type=button data-undo>Undo</button></div>';
 box.undo=()=>past.length===place&&past.at(-1)===mark;box.querySelector('b').focus({preventScroll:true})
}

// Going places. Each opens the screen that already exists for it.
const coachGuide=new Set(['brand','who','sells','category','bizType','about','style','voice','photos','headline','subhead','callout','email','pay','delivery','policy','question','answer','features','benefits','quotes','social','closing']);
const coachInGuide=()=>launchOpen&&!launchStarting;
function runCoach(go,from){
 if(go.do==='ask')return askCoach(go.at,{product:go.product??-1}).el.querySelector('.coA').focus({preventScroll:true});
 if(go.do==='template')return $('shopView').open?$('shopCopy').click():(shopAt=coachShop.at,$('shopCopy').click());
 withSamples(()=>{
 const work=!['start','examples','sample','shop'].includes(go.do),at=coachAt();
 if(work&&at<0)return;if(coachInGuide()&&!['field','product','add','step','backup','cloud','export','preview','try'].includes(go.do)&&!leaveProduct())return;
 if(!coachWide())closeCoach(false);else coachBack=from;
 if(work&&at!==active){openProject(at);coachTalk.key=coachKey()}
 coachGo[go.do](go.at);followCoach()
 })
}
const coachGo={
 field(k){
 if(coachInGuide()){if(coachGuide.has(k))return launchEdit(k);if(!leaveProduct())return;closeLaunch('web')}
 const guideOnly=['voice','category','sells','bizType'].includes(k);
 if(studio(fields())&&coachGuide.has(k)&&(guideOnly||!viewNow()&&canResume(active))){resumeLaunch();return launchEdit(k)}
 if(!viewNow())closeWelcome();
 if(k==='style'||k==='template'||guideOnly){if(!['web','ads','motion','board'].includes(tab)){tab='web';render()}openPanel('design');return $('looks').querySelector('button')?.focus()}
 if(k==='uploadLogo'){if(!['web','ads','motion','board'].includes(tab)){tab='web';render()}openPanel('design');$('uploadLogo').scrollIntoView({block:'center'});return $('uploadLogo').focus({preventScroll:true})}
 editField(k)
 },
 step(n){if(coachInGuide())goStep(n);else if(studio(fields()))resumeLaunch(n);else coachGo.field(n===3?'others':'review')},
 product(i){if(!studio(fields()))return coachGo.field(i?'others':'item');if(!coachInGuide())resumeLaunch(3);launchEdit('product'+i)},
 add(){if(!studio(fields()))return coachGo.field(fields().item?'others':'item');if(!coachInGuide())resumeLaunch(3);else goStep(3);if(+fields().launchStep===3&&settleProduct())productAction('add')},
 resume(){if(!coachInGuide())resumeLaunch()},
 start(){if($('shopView').open)$('shopView').close();coachShop=null;openLaunch()},
 examples(){if($('shopView').open)return $('shopView').close();if(viewNow())goHome();if(!$('welcome').hidden){if($('stepOne').hidden)$('wBack').onclick();$('seeStories').click()}},
 sample(key){openLaunch();startSample(key,$('lSamples').querySelector('[data-sample='+key+']')||$('lSamples'))},
 shop(i){if(viewNow())goHome();if(!$('welcome').hidden)shopButtons()[i].click()},
 tab(name){if(launchOpen)return closeLaunch(name);if(!viewNow())closeWelcome();$(name).click()},
 try(){coachGo.preview();if(tab==='web'&&!launchOpen)openTry(null);else if(launchOpen)$('tryGuide').click()},
 preview(){if(coachInGuide()&&innerWidth<861)return $('lPeek').click();if(coachInGuide()&&!leaveProduct())return;document.body.classList.remove('sheet');coachGo.tab('web')},
 export(){if(coachInGuide()&&!settleProduct())return;if(!viewNow())closeWelcome();$('download').click()},
 backup(){$('backup').click()},brief(){if(coachInGuide()){if(!leaveProduct())return;closeLaunch('web')}if(!viewNow())closeWelcome();if(studio(fields()))openBrief();else coachGo.field('item')},cloud(){$('cloudButton').click()}
};
async function copyCoach(b,text){
 try{await navigator.clipboard.writeText(text);b.textContent='Copied'}catch{const el=b.closest('.coDraft,.coGroup').querySelector('textarea,.coText');if(el.select)el.select();else getSelection().selectAllChildren(el);b.textContent='Selected'}
 setTimeout(()=>{b.textContent='Copy'},2000)
}
// An example is read from the file "Use This Template" uses. Nothing is added to the visitor's projects.
const coachFiles=new Map();
async function openCoachShop(i,from,ask='',loose=false){
 const b=shopButtons()[i],mark=openCoachShop.turn=(openCoachShop.turn||0)+1;
 try{
 if(!coachFiles.has(b.dataset.copy)){const res=await fetch(b.dataset.copy);if(!res.ok)throw Error();coachFiles.set(b.dataset.copy,parseProjects({projects:[{...blank(),...await res.json()}]})[0])}
 if(mark!==openCoachShop.turn||loose===$('shopView').open)return;
 const {sales:_,...d}=coachFiles.get(b.dataset.copy);// The copy leaves the address out, the example itself takes orders by email.
 coachShop={name:b.dataset.name,d:{...d,email:'hello@example.com'},loose,at:i};openCoach(from,ask)
 }catch{const el=loose?$('status'):$('shopNote');el.textContent='The example could not be opened. Check your connection and try again.'}
}

$('coach').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const x=b.dataset,box=b.closest('.coMsg'),m=box&&coachTalk.list.find(m=>m.el===box),focus=m=>m.el.querySelector('.coA').focus({preventScroll:true});
 if('leave' in x){coachShop=null;followCoach(true);return $('coachClose').focus()}
 if(x.do)return runCoach(JSON.parse(x.do),b);
 if(x.ask)return focus(askCoach(x.ask));
 if(x.say)return void coachHelp().then(()=>focus(askCoach('',{text:x.say})));
 if(x.start){const on=b.getAttribute('aria-expanded')!=='true',list=b.parentNode.nextElementSibling;for(const o of b.parentNode.children)o.setAttribute('aria-expanded',on&&o===b);list.hidden=!on;if(on)list.innerHTML=talkStarts[+x.start][1].map(q=>'<button type=button data-say="'+esc(q)+'">'+esc(q)+'</button>').join('');return}
 if(x.kind)return focus(askCoach('begin',{text:'I want to start with '+categoryOf(x.kind).name.toLowerCase(),kind:x.kind}));
 if(x.shopat)return runCoach({do:'shop',at:+x.shopat},b);
 if(x.option){const card=b.closest('.coDraft'),change=m.changes[+card.dataset.change];card.querySelector('textarea').value=change.options[+x.option];growText(card.querySelector('textarea'),320);for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o===b);return}
 if(x.review)return reviewCoach(b,m);
 if(x.yes)return confirmCoach(b,m);
 if('no' in x){const box=b.closest('.coAsk'),from=box.from;box.remove();return from.focus()}
 if('undo' in x){const box=b.closest('.coAsk');if(!box.undo()){box.querySelector('b').textContent='You changed other things since. Use Undo at the top to go back step by step.';return b.remove()}$('undo').click();box.innerHTML='<b role=status tabindex=-1>Undone.</b>';return box.firstChild.focus()}
 if('copydraft' in x)return copyCoach(b,b.closest('.coDraft').querySelector('textarea').value);
 if('copytext' in x)return copyCoach(b,b.previousElementSibling.textContent)
});
const growText=(el,most)=>{el.style.height='auto';if(el.scrollHeight)el.style.height=Math.min(el.scrollHeight+2,most)+'px'},growAsk=()=>growText($('coachAsk'),132);
$('coachForm').addEventListener('submit',e=>{e.preventDefault();const text=$('coachAsk').value.trim();if(!text)return;$('coachAsk').value='';growAsk();coachHelp().then(()=>askCoach('',{text}))});
$('coachAsk').addEventListener('input',growAsk);
// Enter sends, Shift and Enter starts a new line.
$('coachAsk').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('coachForm').requestSubmit()}});
$('coachNew').onclick=()=>{coachTalk.key='';followCoach(true);$('coachAsk').focus()};
// Typing in the panel is no part of the page, so the editor's shortcuts leave it alone.
$('coach').addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.stopPropagation();e.preventDefault();const box=e.target.closest('.coAsk');if(box?.from){const from=box.from;box.remove();return from.focus()}return closeCoach()}
 e.stopPropagation()
});
$('coachClose').onclick=()=>closeCoach();
document.addEventListener?.('click',e=>{
 const b=e.target.closest('[data-coach]');if(!b)return;
 if(b.dataset.coachshop)return openCoachShop(+b.dataset.coachshop,b,b.dataset.coach,true);
 if(b.id==='shopAsk')return coachOn?closeCoach():openCoachShop(shopAt,b);
 if(coachOn&&!b.dataset.coach)return closeCoach();
 if(coachShop?.loose){coachShop=null}
 openCoach(b,b.dataset.coach)
});
$('shopView').addEventListener('close',()=>{if(!coachOn)return;coachShop=null;closeCoach(false);document.body.append($('coach'))});
if(typeof matchMedia==='function')matchMedia('(min-width:1100px)').addEventListener?.('change',()=>placeCoach());
if(typeof ResizeObserver==='function')for(const q of ['#topbar','.lTop','#lFoot','.shopBar'])new ResizeObserver(()=>{if(coachOn&&!coachHeld)placeCoach()}).observe(document.querySelector(q));
