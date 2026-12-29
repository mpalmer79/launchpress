// The workspace around the page: preview, ads view, undo, editor panels, downloads and the first run.
if(typeof FontFace==='function')for(const [name,weight,style,,data] of Object.values(fontFiles))document.fonts.add(new FontFace(name,'url(data:font/woff2;base64,'+data+')',{weight,style}));
// Redraws only when something changed, and keeps keyboard focus on the same button.
function paint(el,html){
 if(el.painted===html)return;
 const key=el.contains?.(document.activeElement)&&document.activeElement.dataset.key;
 el.painted=html;el.innerHTML=html;
 if(key)el.querySelector('[data-key="'+key+'"]')?.focus()
}
const setField=(k,v)=>{$(k).value=v;$(k).dispatchEvent(new Event('input'))};
const studio=d=>Boolean(designs[d.template]);

// Preview. The frame allows no scripts. It is patched in place, so it neither flickers nor loses its scroll position.
function morph(a,b){
 if(a.isEqualNode(b))return;
 if(a.nodeName!==b.nodeName||a.childNodes.length!==b.childNodes.length){a.replaceWith(a.ownerDocument.importNode(b,true));return}
 if(a.nodeType!==1){a.data=b.data;return}
 for(const {name} of [...a.attributes])if(name!=='open'&&!b.hasAttribute(name))a.removeAttribute(name);
 for(const {name,value} of b.attributes)if(name!=='open'&&a.getAttribute(name)!==value)a.setAttribute(name,value);
 [...a.childNodes].forEach((x,i)=>morph(x,b.childNodes[i]))
}
function patchFrame(frame,html){
 const doc=frame.contentDocument,next=new DOMParser().parseFromString(html,'text/html');doc.documentElement.lang=next.documentElement.lang;
 const old=[...doc.querySelectorAll('style:not([data-tool])')],fresh=[...next.querySelectorAll('style')];
 if(old.length!==fresh.length){old.forEach(s=>s.remove());fresh.forEach(s=>doc.head.append(doc.importNode(s,true)))}
 else fresh.forEach((s,i)=>{if(old[i].textContent!==s.textContent)old[i].textContent=s.textContent});
 morph(doc.body,next.body)
}
// One preview answers for the browser, so later ones do not ask and load twice.
let needsScripts=false;
function putFrame(frame,html,wire){
 if(frame.shown===html)return;
 frame.shown=html;
 if(frame.live)return patchFrame(frame,html);
 if(frame.started)return;
 frame.started=true;
 frame.onload=()=>{if(!frame.contentDocument?.body)return;
 if(wire===wirePage&&!frame.sandbox.contains('allow-scripts')&&deaf(frame.contentDocument)){needsScripts=true;frame.sandbox.add('allow-scripts');html=frame.shown;frame.srcdoc=html;return}
 frame.live=true;wire?.(frame.contentDocument);if(frame.shown!==html)patchFrame(frame,frame.shown)};
 if(wire===wirePage&&needsScripts)frame.sandbox.add('allow-scripts');
 frame.srcdoc=html
}
// Safari runs no listeners, not even ours, in a frame without 'allow-scripts'. Only then is it added.
// The frame still inherits this page's security policy, which blocks every inline script, and all user text is escaped.
function deaf(doc){
 let heard=false;const hear=()=>{heard=true};
 doc.addEventListener('lp-probe',hear);doc.dispatchEvent(new Event('lp-probe'));doc.removeEventListener('lp-probe',hear);return !heard
}
function wirePage(doc){
 const style=doc.createElement('style');style.dataset.tool='1';
 style.textContent='[data-edit]{cursor:pointer}@media(hover:hover){[data-edit]:hover{outline:2px dashed currentColor;outline-offset:5px}}';
 doc.head.append(style);setTimeout(()=>{style.textContent+='.hero .title,.hero .sub,.hero .act,.hero .shot,.hero .shot img:not(.cut),.lpObj,.lpBar,.w,.badge{animation:none!important}'},2600);setTimeout(()=>{style.textContent+='.turns{display:none!important}'},13500);
 doc.addEventListener('click',e=>{
 const a=e.target.closest('a'),spot=launchOpen&&e.target.closest('[data-edit^=product]')||e.target.closest('[data-edit]');
 if(a)e.preventDefault();
 if(e.target.closest('summary'))return;
 if(a?.hash&&!spot)return doc.getElementById(a.hash.slice(1))?.scrollIntoView();
 if(spot)editField(spot.dataset.edit)
 })
}
let pageFrame;
function showPage(d){
 const stage=$('stage');stage.className='pageView';
 if(!pageFrame||pageFrame.parentNode?.parentNode!==stage){paint(stage,'<div id=device><iframe title="Page preview. Use the editor to change the text." sandbox="allow-same-origin"></iframe></div>');pageFrame=stage.querySelector('iframe')}
 if(pageFrame){putFrame(pageFrame,page(d,true),wirePage);fitPage()}
}
function fitPage(){
 if(tab!=='web'||!pageFrame?.style)return;
 const box=$('stage'),W=box.clientWidth,H=box.clientHeight,small=W<620,phone=mobile&&!small,width=small?W:phone?390:1280;
 const scale=small?1:phone?Math.min(1,(H-24)/844):Math.min(1,W/1280),tall=phone?844:H/scale;
 Object.assign(pageFrame.style,{width:width+'px',height:tall+'px',transform:scale===1?'':'scale('+scale+')'});
 Object.assign(pageFrame.parentNode.style,{width:width*scale+'px',height:tall*scale+'px'});
 pageFrame.parentNode.className=phone?'phone':''
}
if(typeof ResizeObserver==='function')new ResizeObserver(fitPage).observe($('stage'));

// Ads.
const pictures=new Map();
async function readyModel(m){
 const key=m.images.join('|');
 if(!pictures.has(key)){if(pictures.size>8)pictures.clear();pictures.set(key,loadFrames(m))}
 const [images]=await Promise.all([pictures.get(key),loadFonts(m)]);return images
}
let adRun=0;
function showAds(d){
 const stage=$('stage'),run=++adRun,words=copy(d).map(([title,body])=>'<div class="card words"><div class=row><h3>'+title+'</h3><button type=button data-copy>Copy</button></div><p>'+esc(body)+'</p></div>').join('');
 stage.className='adsView';
 if(!studio(d)){
 stage.painted='';stage.innerHTML='<div class=classicAd>'+adEditor(d)+'</div><h2>Words to go with them</h2><div class=wordGrid>'+words+'</div>';
 $('graphic').onclick=()=>saveAd(d);$('dimensions').onchange=e=>{formatIndex=Number(e.target.value);render();$('dimensions').focus({preventScroll:true})};return
 }
 const about=adAbout(d),list=layoutsFor(about);if(about===d)adOffer='';
 paint(stage,adPicker(d)+'<div class=seg role=group aria-label="Ad size">'+formats.map(([label,w,h],i)=>'<button type=button data-key=f'+i+' data-format='+i+' aria-pressed='+(i===formatIndex)+'>'+label+'<small>'+w+' × '+h+'</small></button>').join('')+'</div><div class="adGrid f'+formatIndex+'">'+list.map(([id,label])=>'<figure><canvas data-scene='+id+' width='+formats[formatIndex][1]+' height='+formats[formatIndex][2]+' role=img aria-label="'+label+' ad"></canvas><figcaption><b>'+label+'</b><button type=button data-save='+id+'>Save PNG</button></figcaption></figure>').join('')+'</div><div id=worldBox></div><div id=printBox></div><h2>Words to go with them</h2><div class=wordGrid id=wordGrid></div>');
 paint($('wordGrid'),words);paint($('printBox'),printHtml(d));paint($('worldBox'),scenesHtml(d));
 sceneTools(d).then(draw=>{if(run===adRun)for(const c of stage.querySelectorAll('canvas[data-world]'))draw(c,c.dataset.world)}).catch(()=>{});
 printTools(d).then(draw=>{if(run===adRun)for(const c of stage.querySelectorAll('canvas[data-paper]'))draw(c,c.dataset.paper)}).catch(()=>{});
 const m=adModel(about);
 readyModel(m).then(images=>{if(run===adRun)for(const c of stage.querySelectorAll('canvas[data-scene]'))drawStudio(c,m,images,c.dataset.scene)}).catch(()=>{$('status').textContent='A photo could not be drawn. Choose another main photo.'})
}
const png=canvas=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('No image')),'image/png'));
$('stage').addEventListener('change',e=>{if(e.target.id==='adPick'){adOffer=e.target.value;render();$('adPick')?.focus({preventScroll:true})}});
$('stage').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.format){formatIndex=Number(b.dataset.format);return render()}
 if(b.dataset.save){const m=adModel(adAbout(fields()));return download(slug(m.brand)+'-'+(adOffer?slug(adOffer)+'-':'')+m.format.toLowerCase()+'-'+b.dataset.save+'.png',await png($('stage').querySelector('canvas[data-scene='+b.dataset.save+']')),'image/png')}
 if('copy' in b.dataset){
 const p=b.parentNode.nextElementSibling;
 try{await navigator.clipboard.writeText(p.textContent);b.textContent='Copied'}catch{getSelection().selectAllChildren(p);b.textContent='Selected'}
 setTimeout(()=>{b.textContent='Copy'},2000)
 }
});
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'launchpress';

// Undo and redo for the open page. Orders are never part of it.
let past=[],future=[],current=null,lastEdit=['',0];
function forget(){past=[];future=[];current=null}
function remember(d){
 const next=Object.fromEntries(ids.map(k=>[k,d[k]]));
 if(!current){current=next;return paintUndo()}
 const changed=ids.filter(k=>current[k]!==next[k]&&k!=='launchStep');if(!changed.length){current=next;return}
 const label=changed.join(),now=Date.now();
 // Typing in one field counts as one step until there is a pause.
 if(!(label===lastEdit[0]&&now-lastEdit[1]<1200&&past.length)){past.push(current);if(past.length>80)past.shift()}
 lastEdit=[label,now];future=[];current=next;paintUndo()
}
function paintUndo(){$('undo').disabled=!past.length;$('redo').disabled=!future.length}
function step(from,to){
 if(!from.length)return;
 to.push(current);current=from.pop();lastEdit=['',0];const target=current;
 // Undo changes the shop, not the step someone is looking at.
 for(const k of ids)if(k!=='launchStep')$(k).value=target[k]??'';
 // Color and number inputs can normalize a value, so remember what the fields really hold.
 current=Object.fromEntries(ids.map(k=>[k,fields()[k]]));syncChecks();render();paintUndo()
}
$('undo').onclick=()=>step(past,future);$('redo').onclick=()=>step(future,past);

// Editor panels, as a column on wide screens and a sheet on phones.
let panel='design';

function openPanel(name,sheet=true){
 panel=name;
 for(const el of document.querySelectorAll('[data-panel]')){const on=el.dataset.panel===name;if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',on);else el.hidden=!on}
 if(sheet)document.body.classList.add('sheet');
 later(fitPage)
}
function editField(k){
 if(launchOpen)return launchEdit(k);
 const product=/^product(\d+)$/.exec(k);if(product)k=+product[1]?'others':'item';
 if(!['web','ads','motion','board'].includes(tab)){tab='web';render()}
 const el=k==='photos'?null:$(k),home=k==='photos'?'pictures':el.closest('.panel')?.dataset.panel||'words';
 openPanel(home);
 if(el){const box=el.closest('details');if(box)box.open=true;el.focus({preventScroll:true});el.scrollIntoView({block:'center'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1200)}
}
$('editor').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.panel)return openPanel(b.dataset.panel);
 if(b.dataset.look){$('typeset').value=$('accentB').value='';$('scheme').value=Object.keys(designs[b.dataset.look]?.sets||{})[0]||'';return setField('template',b.dataset.look)}
 if(b.dataset.scheme){
 if(b.dataset.scheme==='Custom'){const l=look(fields());$('paper').value=l.bg;$('typeInk').value=l.ink;$('accent').value=l.accent}
 $('accentB').value='';setField('scheme',b.dataset.scheme)
 }
});
$('openSheet').onclick=()=>{openPanel(panel);$('closeSheet').focus()};
$('closeSheet').onclick=()=>{document.body.classList.remove('sheet');later(fitPage);$('openSheet').focus()};
// A headline Launchpress wrote follows the language. One the seller wrote stays.
$('language').addEventListener('change',()=>{
 const d=fields(),was=headlines({...d,language:projects[active]?.language||'en'}),now=headlines(d),i=was.indexOf(d.headline);if(i>=0&&now.length===was.length)setField('headline',now[i])
});
$('shuffle').onclick=()=>{const list=headlines(fields());if(list.length)setField('headline',list[(list.indexOf($('headline').value)+1)%list.length])};
for(const key of ['paper','typeInk','accent'])$(key).addEventListener('input',()=>{if(studio(fields()))$('scheme').value='Custom';else $('palette').value='Custom';refresh()});

const missing=d=>[[!d.brand,'brand','Add a business name'],[!d.item,'item','Say what you sell'],[$('price').validity.valid===false||priceFault(d),'price','Check the price. '+priceHelp],[$('sale').validity.valid===false||saleFault(d),'sale','Check the sale price. '+saleHelp(d)],[othersFault(d),'others','Check the prices under More for sale. '+othersFault(d)],[choicesFault(d),'choices','Check the choices. '+choicesFault(d)],[d.pay&&!link(d),'pay','The checkout link must start with https://'],[d.site&&!siteLink(d),'site','The page address must start with https://'],[!$('email').validity.valid,'email','Check the email address']].filter(x=>x[0]);
// A copy of an example still names a shop, or a person, that does not exist.
const stillExample=d=>Boolean(d.example)&&(d.brand===d.example||/, fictional owner$/.test(d.aboutName));
function nextStep(d){
 const bad=missing(d)[0];
 if(stillExample(d))return d.brand===d.example?['This is a copy of an example. Put in your own name, words and photos.','brand']:['The story here is still the made-up one from the example.','about'];
 if(bad)return [bad[2],bad[1]];
 const work=sellsWork(d);
 if(!link(d))return work?['Nobody can reach you yet. Add an email or phone number.','email']:['Buyers cannot order yet. Add a checkout link or email.','pay'];
 if(!hasPrice(d)&&work)return ['No price yet, so the page leaves it out. Add one if you like.','price'];
 if(!hasPrice(d))return ['No price yet. The page says “Price on request”.','price'];
 if(frames(d).some(sampleNameOf))return ['These are sample photos. Add your own.','photos'];
 return work&&!d.pay?['People can write or call. You agree on the details yourself.','email']:d.pay?['Checkout linked. Check that its price matches.','pay']:['Buyers can ask by email. You arrange payment yourself.','email']
}
function paintShell(d){
 const wide=studio(d);paintSale(d);paintChoices(d);paintShelf(d);
 document.body.dataset.tab=tab;document.body.classList.remove('loading');
 for(const [id,name] of [['board','board'],['web','web'],['ads','ads'],['motion','motion'],['plan','plan'],['manage','sales']])$(id).setAttribute('aria-current',tab===name?'page':'false');
 $('wide').setAttribute('aria-pressed',!mobile);$('narrow').setAttribute('aria-pressed',mobile);
 $('board').hidden=$('surprise').hidden=!wide;$('photoColors').hidden=!photoSource(d);$('logoNow').hidden=$('logoColors').hidden=!ownLogo(d);if(ownLogo(d)){$('logoPic').src=ownLogo(d);$('logoPic').style.background=logoPlate(d,'#e6e3ee')}
 paintShots(d);paintSeason(d);$('studioControls').hidden=!wide;$('classicControls').hidden=wide;$('unitLabel').hidden=d.term!=='One time';
 for(const el of document.querySelectorAll('.studioOnly'))el.hidden=!wide;
 $('customColors').hidden=wide?d.scheme!=='Custom':d.palette!=='Custom';$('accentLabel').hidden=!wide;
 const names=[...Object.keys(designs),...(wide?[]:['Classic'])];
 paint($('looks'),names.map(n=>{const l=n==='Classic'?null:look({...d,template:n,scheme:n===d.template?d.scheme:''});return '<button type=button data-key="'+n+'" data-look="'+n+'" aria-pressed="'+(d.template===n)+'">'+(l?'<span class=aa style="background:'+l.bg+';color:'+l.ink+';font-family:'+esc('"'+l.design.head+'"')+';font-weight:'+l.design.weight+'"><i style="background:'+l.accent+'"></i>'+(l.design.caps?'AA':'Aa')+'</span>':'<span class=aa style="font-family:Georgia">Aa</span>')+'<b>'+n+'</b><small>'+(l?l.design.note:'Your earlier design')+'</small></button>'}).join(''));
 if(wide)paint($('schemes'),[...Object.entries(designs[d.template].sets),['Custom',[d.paper,d.typeInk,d.accent,d.paper,d.accent]]].map(([n,s],i)=>'<button type=button data-key="s'+n+'" data-scheme="'+n+'" aria-pressed="'+((designs[d.template].sets[d.scheme]||d.scheme==='Custom'?d.scheme:Object.keys(designs[d.template].sets)[0])===n)+'"><span>'+[0,4,2,1].map(j=>'<i style="background:'+esc(s[j])+'"></i>').join('')+'</span>'+n+'</button>').join(''));
 const [text,field]=nextStep(d);
 paint($('notice'),'<button type=button data-go="'+field+'">'+esc(text)+'</button>')
}
$('notice').addEventListener('click',e=>{const b=e.target.closest('button');if(b)editField(b.dataset.go)});
document.addEventListener?.('click',e=>{const b=e.target.closest('[data-go]');if(b&&!$('notice').contains(b)){$('kit').close();editField(b.dataset.go)}if(!e.target.closest('#more')||e.target.closest('#more div'))$('more').open=false});
document.addEventListener?.('keydown',e=>{
 if(e.key==='Escape'){if($('more').open){$('more').open=false;$('more').querySelector('summary').focus()}else if(!document.querySelector('dialog[open]')&&document.body.classList.contains('sheet'))document.body.classList.remove('sheet');later(fitPage)}
 if(!(e.ctrlKey||e.metaKey)||e.altKey||document.querySelector('dialog[open]')||!$('welcome').hidden||launchOpen)return;
 const k=e.key.toLowerCase();
 // Search and order fields are not part of the page, so they keep the browser's own undo.
 if(['z','y'].includes(k)&&(!e.target.id||ids.includes(e.target.id)||!e.target.matches('input,textarea'))){e.preventDefault();k==='y'||e.shiftKey?step(future,past):step(past,future)}
});
document.addEventListener?.('visibilitychange',()=>{if(document.hidden&&queued)render()});
// Messages fade by themselves. Screen readers hear them once.
let toastTimer;
if(typeof MutationObserver==='function')new MutationObserver(()=>{clearTimeout(toastTimer);if($('status').textContent)toastTimer=setTimeout(()=>{$('status').textContent=''},7000)}).observe($('status'),{childList:true,characterData:true,subtree:true});

// Downloads.
$('download').onclick=()=>{
 const list=missing(fields()),soon=!list.length&&!link(fields());$('kitStatus').textContent='';
 $('kitIssues').innerHTML=list.length?'<p>Fix this first:</p>'+list.map(([,k,text])=>'<button type=button data-go="'+k+'">'+text+'</button>').join(''):soon?'<p>There is no way to order yet, so your page will say “Orders opening soon”.</p><button type=button data-go=pay>Add a checkout link or email</button>':'';if(stillExample(fields()))$('kitIssues').innerHTML+='<p>This page still has the made-up name or story of the example. Make it your own before you share it.</p><button type=button data-go='+(fields().brand===fields().example?'brand':'about')+'>Change it</button>';
 $('kitAll').disabled=$('kitPage').disabled=Boolean(list.length);$('kit').showModal()
};
$('closeKit').onclick=()=>$('kit').close();
$('kitPage').onclick=()=>{download('index.html',page(fields()),'text/html');$('kitStatus').textContent='index.html is in your downloads.'};
$('kitAll').onclick=async()=>{
 const d=fields(),files=[['index.html',page(d)],['words.txt',copy(d).map(([title,body])=>title.toUpperCase()+'\n\n'+body).join('\n\n\n')],...(creditsFor(d).length?[['photo-credits.txt',creditsText(d)]]:[])];
 $('kitAll').disabled=true;
 try{
 if(studio(d)){
 const canvas=document.createElement('canvas'),list=layoutsFor(d);let n=0;
 for(let i=0;i<formats.length;i++){
 const m=adModel(d,i),images=await readyModel(m);canvas.width=m.w;canvas.height=m.h;
 for(const [id] of list){$('kitStatus').textContent='Drawing ad '+(++n)+' of '+list.length*formats.length+'…';drawStudio(canvas,m,images,id);files.push(['ads/'+m.format.toLowerCase()+'-'+id+'.png',new Uint8Array(await (await png(canvas)).arrayBuffer())])}
 }
 // One square ad and one story for each other product.
 for(const o of offers(d))for(const i of [0,2]){
 const m=adModel(aboutOffer(d,o),i),images=await readyModel(m);$('kitStatus').textContent='Drawing '+o.name+'…';canvas.width=m.w;canvas.height=m.h;drawStudio(canvas,m,images,'split');files.push(['ads/products/'+slug(o.name)+'-'+m.format.toLowerCase()+'.png',new Uint8Array(await (await png(canvas)).arrayBuffer())])
 }
 files.push(['promo.html',studioMovie(adModel(d),d)]);
 // The picture apps show when someone shares the page's link.
 const wide={...adModel(d,3),w:1200,h:630};canvas.width=1200;canvas.height=630;drawStudio(canvas,wide,await readyModel(wide),'split');files.push(['preview.png',new Uint8Array(await (await png(canvas)).arrayBuffer())]);
 $('kitStatus').textContent='Drawing the logo and board…';files.push(...await brandFiles(d))
 }else{
 for(const [i,[name]] of formats.entries())files.push(['ads/'+name.toLowerCase()+'.png',new Uint8Array(await (await classicPng(d,i)).arrayBuffer())]);
 files.push(['promo.html',animatedPage(campaign(d))])
 }
 download(slug(d.brand)+'-launch-kit.zip',zip(files),'application/zip');$('kitStatus').textContent='Your kit is in your downloads. Unzip it and open index.html.'
 }catch{$('kitStatus').textContent='The kit could not be made. Download just the page, then save ads one at a time.'}finally{$('kitAll').disabled=false}
};

// First run, and every new page after it.
let looksFor=null,newPhotos=[],newCover='',newColors=null,newCut='',newLeft='',typing;
// The example shop someone wants a page like: its name, design and colors. Editing the sentence keeps it.
let likeShop=null;
const frameHtml='<iframe tabindex=-1 title="" sandbox="allow-same-origin"></iframe>';
const demo=()=>'I make soy candles in small batches and sell them for $24 each, called Ember & Oak. They come with three scents, a 40 hour burn time and gift wrapping.';
const draft=text=>({...defaults,...starter(text),...(newPhotos.length?galleryFields(defaults,newPhotos,newCover):{})});
function liveLooks(){
 const text=$('wIdea').value.trim(),d=draft(text.length>8?text:demo());
 [...$('wShow').querySelectorAll('iframe')].forEach((f,i)=>{const name=['Atelier','Poster','Market'][i];putFrame(f,page({...d,template:name,scheme:''},true))})
}
function openWelcome(){
 newPhotos=[];newCover=newCut=newLeft='';newColors=null;likeShop=null;$('wLift').checked=false;$('wIdea').value='';$('wError').textContent='';paintNewPhotos();bringSentence();
 $('stepOne').hidden=false;$('stepTwo').hidden=$('stepAsk').hidden=true;$('welcome').hidden=false;$('shell').inert=true;$('skipWelcome').textContent=firstRun()?'See an example':'Back to the editor';
 document.body.classList.add('welcoming');document.body.classList.remove('loading','sheet');
 $('wShow').innerHTML=[0,1,2].map(()=>'<div>'+frameHtml+'</div>').join('');liveLooks();paintHome();$($('carryOn').hidden?'startLaunch':'carryOn').focus?.({preventScroll:true});$('welcome').scrollTop=0;markPlace()
}
// The editor never opens before the sample photos are in, so none can be missing from a page or download.
function closeWelcome(){if(!samplesDone){withSamples(closeWelcome);return}$('welcome').hidden=true;$('shell').inert=false;document.body.classList.remove('welcoming');$('wShow').innerHTML='';$('wLooks').innerHTML='';markPlace();later(fitPage)}
const untouched=p=>isSample(p)||!p.launchStep&&!p.sales?.length&&!p.brand&&!p.item;
const firstRun=()=>projects.length===1&&untouched(projects[0]);
function finishWelcome(d){
 if(untouched(projects[active])){projects[active]={...defaults,...d};openProject(active)}else addProject(d);
 tab='board';mobile=false;openPanel('design',false);closeWelcome();render();$('board').focus()
}
$('wIdea').oninput=()=>{keepSentence();if(!$('wIdea').value.trim())likeShop=null;$('wError').textContent='';clearTimeout(typing);typing=setTimeout(liveLooks,220)};
$('wIdea').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('wGo').click()}};
$('stepOne').addEventListener('click',e=>{const b=e.target.closest('[data-idea]');if(b){likeShop=null;$('wIdea').value=b.dataset.idea;keepSentence();$('wError').textContent='';liveLooks();$('wIdea').focus()}});
// The photos beside the sentence. What was accepted is always on screen, and what was not is named.
function paintNewPhotos(){
 const n=newPhotos.length;paint($('wGallery'),n?photoBoard(newPhotos,newCover):'');$('wPhotoText').textContent=n?'Add more photos':'Add photos';$('wPhotoRoom').textContent=roomText(n);$('wPhotos').disabled=n>=photoKeys.length;
 $('wGo').textContent=!newLeft?'Design my page':n?'Go on with '+photoCount(n):'Go on without photos'
}
let photoRun=0;
// The colors and the cutout follow the cover, so they are worked out again when it changes.
async function useNewPhotos(list,cover){
 const run=++photoRun,moved=cover!==newCover;newPhotos=list;newCover=cover;paintNewPhotos();keepSentence();liveLooks();if(!moved)return;
 newColors=null;newCut='';$('wLift').checked=false;$('wGo').disabled=Boolean(cover);if(!cover)return;
 const colors=await Promise.all([false,true].map(dark=>photoPalette(cover,dark))).catch(()=>null),cut=await liftOff(cover).catch(()=>'');
 if(run===photoRun){newColors=colors;newCut=cut;$('wGo').disabled=false}
}
const tellNew=(text,bad)=>{newLeft=bad;$('wPhotoError').textContent=bad;if(text)$('wPhotoSaid').textContent=text;paintNewPhotos()};
$('wPhotos').onchange=async e=>{
 const list=[...e.target.files];e.target.value='';if(!list.length)return;
 $('wPhotoText').textContent='Preparing…';$('wGo').disabled=$('wPhotos').disabled=true;
 const got=await takePhotos(list,newPhotos);$('wGo').disabled=false;
 tellNew(got.added.length?photoCount(got.added.length)+' ready.':'',refusedText(got));
 if(got.added.length)await useNewPhotos([...newPhotos,...got.added].slice(0,photoKeys.length),newCover||got.added[0])
};
$('wGallery').addEventListener('click',e=>{const b=e.target.closest('[data-photodo]');if(b)photoAction(b,$('wGallery'),()=>({list:newPhotos,cover:newCover}),useNewPhotos,tellNew)});
// The sentence and its photos outlast a reload and a look at another view, in this tab, until a page is made from them.
const sentenceKey=()=>store('pressSentence'),tabStore=()=>{try{return globalThis.sessionStorage||null}catch{return null}};
let sentenceRun=0;
function dropSentence(){sentenceRun++;try{tabStore()?.removeItem(sentenceKey())}catch{}}
async function keepSentence(){
 const run=++sentenceRun,home=tabStore();if(!home)return;const list=[...newPhotos],text=$('wIdea').value;
 try{if(list.length)await keepPhotos(list.map(picture=>({picture})));if(run!==sentenceRun)return;
 if(!text.trim()&&!list.length)home.removeItem(sentenceKey());else home.setItem(sentenceKey(),JSON.stringify({text,photos:list.map(u=>photoIds.get(u)).filter(Boolean),cover:photoIds.get(newCover)||''}))}catch{}
}
async function bringSentence(){
 let kept;try{kept=JSON.parse(tabStore()?.getItem(sentenceKey())||'null')}catch{}
 if(!kept||typeof kept.text!=='string')return;const run=sentenceRun;$('wIdea').value=kept.text.slice(0,3000);
 const refs=Array.isArray(kept.photos)?kept.photos.slice(0,photoKeys.length):[];if(!refs.length)return;
 try{const {list}=await findPhotos(refs.map(picture=>({picture}))),back=list.map(p=>p.picture);if(run!==sentenceRun||newPhotos.length||$('welcome').hidden)return;const found=back.filter(Boolean);if(found.length)await useNewPhotos(found,back[refs.indexOf(kept.cover)]||found[0]);if(found.length<refs.length)tellNew('','Some photos could not be brought back. Add them again.')}catch{tellNew('','Your photos could not be brought back. Add them again.')}
}
// What Launchpress understood, to put right before a look is chosen.
const paintFor=()=>{const n=looksFor.brand;$('looksTitle').textContent=n&&n.length<26?'Pick a look for '+n:'Pick a look'};
for(const [id,key] of [['wName','brand'],['wItem','item'],['wPrice','price']])$(id).addEventListener('input',()=>{
 if(!looksFor)return;const wrote=looksFor.headline===(headlines(looksFor)[0]||'');const was=looksFor.item;looksFor[key]=$(id).value.trim();if(key==='item'&&looksFor.brief&&looksFor.item)looksFor=renameAct(looksFor,was);if(wrote)looksFor.headline=headlines(looksFor)[0]||'';const bad=key==='price'&&($('wPrice').validity.valid===false||priceFault(looksFor));if(bad)looksFor.price='bad';
 $('wFixNote').textContent=priceFault(looksFor)?priceHelp:'';if(looksFor.price==='')looksFor.sale=looksFor.saleEnds='';paintFor();clearTimeout(typing);typing=setTimeout(()=>{if(looksFor)paintLooks()},220)
});
// Shows the chosen photo, as it is or lifted off its background, in every look.
function paintLooks(){
 const on=Boolean(newCut)&&$('wLift').checked,key=photoKeys[+looksFor.cover];if(newCut)Object.assign(looksFor,{[key]:on?newCut:newCover,cutouts:on?key:''});
 for(const b of $('wLooks').querySelectorAll('button')){const n=b.dataset.look;putFrame(b.querySelector('iframe'),page({...looksFor,template:n,scheme:n===looksFor.template?looksFor.scheme:''},true))}
}
$('wLift').onchange=()=>{if(looksFor)paintLooks()};
$('wGo').onclick=()=>{
 const text=$('wIdea').value.trim();
 if(text.length<4||!/\p{L}{2}/u.test(text)){$('wError').textContent='Tell us what you do or sell, for example “I teach guitar” or “I make soy candles and sell them for $24”.';$('wIdea').focus();return}
 const ask=needsAsking(text);if(ask)return openAsk(ask,text);
 const d=draft(text);if(!d.item)return openAsk(readNow(text),text);moreLooks=[];askText=text;askNow=null;showLooks(d)
};
function showLooks(d){
 looksFor=d;$('wName').value=d.brand;$('wItem').value=d.item;$('wPrice').value=d.price;$('wFixNote').textContent='';
 if(likeShop)Object.assign(d,{template:likeShop.template,scheme:likeShop.scheme});
 const set=newColors?.[+isDark(d.template)];if(set)Object.assign(d,set,{scheme:'Custom'});
 const order=[d.template,...Object.keys(designs).filter(n=>n!==d.template)];
 $('stepOne').hidden=$('stepAsk').hidden=true;$('stepTwo').hidden=false;$('wAsk').hidden=Boolean(d.language&&d.language!=='en');paintFor();$('wLeft').textContent=newLeft?(newPhotos.length?'Your page uses '+photoCount(newPhotos.length)+'. ':'Your page has no photos yet. ')+newLeft:'';
 $('wLooks').innerHTML=order.map((n,i)=>'<button type=button data-look="'+n+'" style="--i:'+i+'"><span class=shotBox>'+frameHtml+'</span><b>'+n+(i?'':' <em>'+(set?'In your photo’s colors':likeShop?'Like '+esc(likeShop.name):'Suggested')+'</em>')+'</b><small>'+designs[n].note+'</small></button>').join('');
 $('wLiftBox').hidden=!newCut;paintLooks();
 $('welcome').scrollTop=0;$('looksTitle').focus({preventScroll:true})
}
$('wAsk').onclick=()=>{const b=askNow||readNow(askText);openAsk({...b,open:b.open.filter(x=>x!=='work')},askText)};
$('wBack').onclick=()=>{$('stepOne').hidden=false;$('stepTwo').hidden=$('stepAsk').hidden=true;$('wLooks').innerHTML='';looksFor=null;liveLooks();$('wIdea').focus()};
$('wLooks').onclick=async e=>{
 const b=e.target.closest('button');if(!b||!looksFor)return;
 const bad=priceFault(looksFor);if(bad){$('wPrice').focus();return}
 const name=b.dataset.look,d={...looksFor,template:name,scheme:name===looksFor.template?looksFor.scheme:Object.keys(designs[name].sets)[0]};looksFor=null;
 const more=moreLooks;moreLooks=[];await keepPhotos([d,...more]);welcomed=true;dropSentence();withSamples(()=>{finishWelcome(d);if(more.length){const at=active;for(const m of more)addProject(m);openProject(at);$('status').textContent='You have '+(more.length+1)+' projects now, one for each kind of work. Switch between them in the menu at the top.'}})
};
$('skipWelcome').onclick=async()=>{const d=firstRun()&&draft($('wIdea').value.trim()||samples[0]);if(d)await keepPhotos([d]);withSamples(()=>{if(d&&firstRun()){dropSentence();finishWelcome(d)}else closeWelcome()})};
