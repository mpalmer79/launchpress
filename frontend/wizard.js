// The launch guide: five steps from an idea to a finished shop, with the real page beside them.
// It keeps no copy of the shop. Every control writes to the same fields as the editor, so undo, saving, backups and the cloud
// work as they always did. Only what is being looked at lives here: the step, the open product form and the preview size.
let launchOpen=false,launchStarting=false,launchPhone=false,launchFrame=null,launchShown=0,productForm=null,launchBusy=false;
const launchField=k=>$('lForm').querySelector('[data-field="'+k+'"]');
const say=text=>{$('lStatus').textContent=text};
const icon=path=>'<svg class=ic viewBox="0 0 24 24" aria-hidden=true><path d="'+path+'"/></svg>';
const launchIcons={check:'M5 12.5l4.5 4.5L19 7.5',edit:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',copy:'M8 8h12v12H8zM4 16V4h12',bin:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',star:'M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 17l-5.3 2.9 1.2-6-4.5-4.1 6-.7z',top:'M12 20V6M6 11l6-6 6 6',plus:'M12 5v14M5 12h14'};

// Projects. A new launch never touches one that holds something.
const launchBase=()=>({...blank(),template:'Atelier',music:'On',basket:'On',extras:'On',entry:'On',launchStep:'1'});
const emptyLaunch=p=>{const base=launchBase();return Boolean(p.launchStep)&&!p.sales?.length&&ids.every(k=>['launchStep','idea','theme'].includes(k)||(p[k]??base[k])===base[k])};
function newLaunch(d){
 const free=[projects[active],...projects].find(p=>untouched(p)||emptyLaunch(p));productForm=null;launchStarting=false;launchShown=0;
 if(free){const at=projects.indexOf(free);projects[at]={...defaults,...d};openProject(at)}else addProject(d)
}
const sampleList=(c,urls)=>c.products.map(([name,price,unit,kind,group,photo,description,featured],i)=>({name,price,unit,kind,group,photo:urls.get(photo)||'',cut:false,description,facts:'',featured:Boolean(featured),url:'',included:i?'':c.sample.features,choices:''}));
const launchPhotosOf=c=>[...new Set([...c.gallery,c.photo,...c.products.map(p=>p[5])])];
async function loadSamples(names){const urls=new Map();await Promise.all([...new Set(names)].map(n=>samplePhoto(n).then(u=>urls.set(n,u),()=>{})));return urls}
const galleryPatch=(c,urls)=>{const [a='',b='']=c.gallery.map(n=>urls.get(n)).filter(Boolean),main=a||urls.get(c.photo)||'';return main?{media:'custom',cover:'0',picture:main,pictureB:b}:{}};
// The closest category, also before one is picked: from the words, or from what is sold. Null when nothing says so.
const closestKind=d=>briefOf(d)?categoryOf(d.category):categoryOf(d.category)||categoryOf(adviceKindIn([d.item,d.brand,d.others,d.about].join(' ')))||(d.sells==='services'?categoryOf('lessons'):null);
function sampleLaunch(c,urls){
 const s=styleOf(c.style),{features:_,...words}=c.sample,d={...launchBase(),...stylePatch(s),...words,bizType:c.type,sells:c.sells,category:c.key,voice:s.voice,callout:voiceButton(s.voice,c.sells),...galleryPatch(c,urls),sampleBusiness:c.key};
 return {...d,...writeProducts(d,sampleList(c,urls))}
}
async function startSample(key,button){
 const c=categoryOf(key);if(!c||launchBusy)return;launchBusy=true;button.setAttribute('aria-busy','true');$('lStartNote').textContent='Opening '+c.sample.brand+'…';
 try{const urls=await loadSamples(launchPhotosOf(c)),d=sampleLaunch(c,urls);await keepPhotos([d]);newLaunch(d);if(urls.size<launchPhotosOf(c).length)say('Some sample photos could not be loaded. Check your connection, or add your own.')}
 finally{launchBusy=false;button.removeAttribute('aria-busy');$('lStartNote').textContent=''}
}

// Opening and closing.
function rememberLaunch(on){try{if(on)localStorage.setItem(store('pressLaunch'),'1');else localStorage.removeItem(store('pressLaunch'))}catch{}}
function showLaunch(){
 // The first page may still wait for the sample photos. It goes away now, and the editor behind it stays closed.
 $('welcome').hidden=true;withSamples(()=>{closeWelcome();if(launchOpen)$('shell').inert=true});document.body.classList.remove('sheet','loading');document.body.classList.add('launching');launchOpen=true;$('launch').hidden=false;$('shell').inert=true;markPlace()
}
function openLaunch(){
 showLaunch();launchStarting=true;productForm=null;paintStart();if(!samplesDone)withSamples(()=>{if(launchStarting)paintStart()});$('launch').scrollTop=0;$('lStartTitle').focus({preventScroll:true})
}
// Goes on with the open project, at the step it was left at.
function resumeLaunch(step){
 showLaunch();launchStarting=false;launchShown=0;productForm=null;$('launchStep').value=String(step||fields().launchStep||1);rememberLaunch(true);render()
}
function hideLaunch(){launchOpen=launchStarting=false;productForm=null;$('launch').hidden=true;document.body.classList.remove('launching','peeking');$('shell').inert=false}
// A product in the form is saved first. When it cannot be, the person decides.
const leaveProduct=()=>launchStarting||!productForm||!draftTouched()||saveProduct()||confirm('This product is not finished. Close without it?');
function closeLaunch(to='web'){
 if(!launchOpen)return;hideLaunch();rememberLaunch(false);
 if(firstRun())return openWelcome();
 tab=to;welcomed=false;markPlace();render();later(fitPage);$(({plan:'plan',ads:'ads',motion:'motion',board:'board'})[to]||'web').focus()
}
function paintStart(){
 const going=projects.map((p,i)=>[p,i]).filter(([p])=>p.launchStep&&!emptyLaunch(p));
 $('lSteps').hidden=$('lFoot').hidden=$('lWork').hidden=$('lUndo').hidden=$('lSave').hidden=true;$('lStart').hidden=false;$('launch').dataset.step=0;$('lExit').textContent=firstRun()?'Back':'Back to the editor';
 paint($('lSamples'),sampleShops.map(key=>{const c=categoryOf(key),s=styleOf(c.style);return '<button type=button data-sample="'+key+'" data-key="'+key+'"><img src="'+sampleSrc(c.photo)+'" alt="" loading=lazy decoding=async><span><b>'+esc(c.sample.brand)+'</b><small>'+esc(c.name)+', '+s.name.toLowerCase()+'</small></span></button>'}).join(''));
 paint($('lCredits'),Object.values(launchPhotos).map(p=>'<li><a href="'+p.source+'" target=_blank rel="noopener noreferrer">'+esc(p.title)+'</a> by '+esc(p.by)+'</li>').join(''));
 $('lGoing').hidden=!going.length;
 paint($('lGoingList'),going.map(([p,i])=>{const d={...blank(),...p},c=categoryOf(d.category),src=frames(d)[0]||sampleSrc(c?.photo||'jar');return '<button type=button data-resume='+i+' data-key=r'+i+'><img src="'+src+'" alt=""><span><b>'+esc(d.brand||'Untitled')+'</b><small>'+launchSteps[d.launchStep-1].name+', '+readiness(d).score+'% ready</small></span></button>'}).join(''))
}

// Small pieces the steps are made of.
const errorOf=k=>'<p class=lErr id="lErr-'+k+'" data-error="'+k+'" role=alert></p>';
function box(k,label,{rows,hint='',place='',opt=false,type='text',ideas=false}={}){
 const most=$(k).maxLength,common=' id="l-'+k+'" data-field="'+k+'"'+(most>0?' maxlength='+most:'')+' placeholder="'+esc(place)+'" aria-describedby="lErr-'+k+(hint?' lHint-'+k:'')+'"';
 return '<div class=lBox><label for="l-'+k+'">'+label+(opt?' <span class=opt>optional</span>':'')+'</label>'+(rows?'<textarea rows='+rows+common+'></textarea>':'<input type='+type+common+'>')+(hint?'<small id="lHint-'+k+'">'+hint+'</small>':'')+(ideas?'<div class=ideas data-ideas="'+k+'"></div>':'')+errorOf(k)+'</div>'
}
const choice=(k,label,html,kind='')=>'<div class="lChoice '+kind+'" role=group aria-label="'+label+'"><h2>'+label+'</h2><div>'+html+'</div></div>';
const setButton=(k,v,html)=>'<button type=button data-set='+k+' data-value="'+v+'">'+html+'</button>';
const moreBox=(title,html)=>'<details class=lMore><summary>'+title+'</summary>'+html+'</details>';
const styleCards=()=>stylePresets.map(s=>{const l=look({template:s.template,scheme:s.scheme,typeset:s.typeset});return '<button type=button data-style='+s.key+' class=styleCard style="background:'+l.bg+';color:'+l.ink+'"><span class=styleType style="font:'+l.design.weight+' 34px/1 '+esc('"'+l.design.head+'"')+',serif'+(l.design.caps?';text-transform:uppercase':'')+'">Aa</span><span class=styleDots>'+[l.accent,l.pop,l.soft].map(c=>'<i style="background:'+c+'"></i>').join('')+'</span><b>'+s.name+'</b><small>'+s.note+'</small></button>'}).join('');

const stepForms={
 1:()=>box('brand','Business name',{place:'Two Hands Clay'})
 +choice('sells','What do you sell?',sellKinds.map(([v,name,note,path])=>setButton('sells',v,icon(path)+'<b>'+name+'</b><small>'+note+'</small>')).join(''),'four')
 +choice('category','Pick the closest category',launchCategories.map(c=>setButton('category',c.key,'<img src="'+sampleSrc(c.photo)+'" alt="" loading=lazy decoding=async><b>'+c.name+'</b>')).join(''),'photoGrid')
 +box('who','Who is it for?',{place:'people who linger over coffee'})
 +box('about','Describe it in a few sentences',{rows:3,place:'What you make, how you started, what matters to you.',hint:'This becomes the story on your page.'})
 +choice('bizType','What kind of business is it?',businessTypes.map(([v,name])=>setButton('bizType',v,name)).join(''),'pills'),
 2:()=>'<div class="lChoice styles" role=group aria-label="Style"><h2>Style</h2><div>'+styleCards()+'</div></div>'
 +'<div class=lChoice role=group aria-label="Main picture"><h2>Main picture</h2><div id=lHero></div>'+errorOf('photos')+'</div>'
 +'<div class=lBox><label for=l-headline>Tagline</label><input id=l-headline data-field=headline maxlength=90 aria-describedby=lErr-headline><div class=ideas data-ideas=headline></div>'+errorOf('headline')+'</div>'
 +choice('voice','Personality',voices.map(v=>setButton('voice',v.key,v.name)).join(''),'pills')
 +'<div class=lChoice role=group aria-label=Colors><h2>Colors</h2><div id=lSchemes class=swatches></div><div class=twoColors><label for=lPrimary>Primary<input type=color id=lPrimary data-color=accent></label><label for=lSecond>Secondary<input type=color id=lSecond data-color=accentB></label></div></div>'
 +'<div class=lChoice role=group aria-label=Typography><h2>Typography</h2><div id=lTypes class=types></div></div>',
 3:()=>'<div id=lProducts></div>',
 4:()=>'<div class=lChoice role=group aria-label=Theme><h2>Theme</h2><div class=themeRow id=lThemes></div><div id=lSchemes class=swatches></div></div>'
 +box('headline','Headline',{})+box('subhead','Line under the headline',{rows:2,place:'Stoneware thrown and glazed by hand.'})
 +box('callout','Order button',{ideas:true})
 +'<h2 class=lPart>How people order</h2>'+box('email','Order email',{type:'email',place:'hello@example.com',hint:'Buyers send their order here and you agree on payment. It is shown on your page.'})+box('pay','Checkout link',{type:'url',opt:true,place:'https://',hint:'A payment page you already have, for your main product. Launchpress never handles money.'})
 +'<h2 class=lPart>Answers buyers look for</h2>'+box('delivery','How will they receive it?',{rows:2,ideas:true})+box('policy','Refund policy',{rows:2,ideas:true})
 +'<div class=lPair>'+box('question','A common question',{ideas:true})+box('answer','Your answer',{rows:2})+'</div>'
 +box('about','Your story',{rows:3})+box('aboutName','Signed',{opt:true,place:'Your name'})
 +moreBox('More sections',box('features','What is included with your main product',{rows:3,place:'One per line'})+box('benefits','Reasons to buy',{rows:2,opt:true,place:'Poured by hand: Small batches, checked one at a time.',hint:'One per line. Only say what is true.'})+box('quotes','Kind words from customers',{rows:2,opt:true,place:'Best mug I own. - Ana',hint:'Only real words, from people who said you may use them.'})+box('social','Your other pages',{rows:2,opt:true,place:'https://instagram.com/yourshop'})+box('closing','Closing line',{opt:true})),
 5:()=>'<div id=lReady></div>'
};

// Paints whatever step the project is at. Called by render(), so it always follows what is really saved.
function paintLaunch(d){
 if(!launchOpen)return false;
 if(launchStarting)return true;
 if(!d.launchStep){hideLaunch();markPlace();return false}
 // A project from a backup or another device may be missing something an earlier step asks for.
 const step=Math.min(+d.launchStep,furthestStep(d));if(step!==+d.launchStep){$('launchStep').value=String(step);d.launchStep=String(step);persist(fields())}
 const r=readiness(d),entering=launchShown!==step;rememberLaunch(true);
 $('lStart').hidden=true;$('lSteps').hidden=$('lFoot').hidden=$('lWork').hidden=$('lUndo').hidden=$('lSave').hidden=false;$('launch').dataset.step=step;$('lExit').textContent='Save and close';
 if(entering){
 launchShown=step;const s=launchSteps[step-1];
 $('lForm').innerHTML='<h1 id=lTitle tabindex=-1>'+s.title+'</h1><p class=lLead>'+s.lead+'</p>'+stepForms[step]();for(const el of $('lForm').querySelectorAll('[id]'))el.painted=undefined;
 $('lForm').scrollTop=0;$('launch').scrollTop=0
 }
 paint($('lSteps'),'<ol>'+launchSteps.map((s,i)=>{const n=i+1,g=r.groups[i],full=g.percent===100;return '<li><button type=button data-step='+n+' data-key=s'+n+(n===step?' aria-current=step':'')+(n>furthestStep(d)?' disabled':'')+' aria-label="Step '+n+', '+s.name+', '+g.percent+'% complete"><i style="--p:'+g.percent+'">'+(full?icon(launchIcons.check):n)+'</i><span>'+s.name+'</span></button></li>'}).join('')+'</ol>');
 $('lBack').textContent='Back';$('lNext').hidden=step===5;paint($('lNext'),step<5?'Next<span>: '+launchSteps[step].name+'</span>':'');$('lWhere').innerHTML='<b>'+r.score+'% ready</b><span>Step '+step+' of 5</span>';$('lBar').style.width=r.score+'%';
 $('lSave').textContent=$('save').textContent==='Saved'?'Saved in this browser':$('save').textContent;$('lSave').title=$('save').title;$('lSave').className=$('save').className;$('lUndo').disabled=!past.length;
 syncForm(d,step,r);paintPreview(d,step);if(entering)showPart(step);
 if(entering)$('lTitle').focus({preventScroll:true});
 return true
}
// Brings the controls up to date with the project, except the one someone is typing in.
function syncForm(d,step,r){
 for(const el of $('lForm').querySelectorAll('[data-field]'))if(el!==document.activeElement&&el.value!==$(el.dataset.field).value)el.value=$(el.dataset.field).value;
 for(const b of $('lForm').querySelectorAll('[data-set]'))b.setAttribute('aria-pressed',d[b.dataset.set]===b.dataset.value);
 for(const b of $('lForm').querySelectorAll('[data-style]')){const s=styleOf(b.dataset.style);b.setAttribute('aria-pressed',d.template===s.template&&Boolean(d.scheme))}
 const kind=d.sells||'physical',lists={headline:taglines(d),callout:[voiceButton(d.voice,d.sells),d.sells==='services'?bookText(d):'Order now'],delivery:deliveryIdeas[kind],policy:policyIdeas[kind],question:questionIdeas[kind]};
 for(const el of $('lForm').querySelectorAll('[data-ideas]')){const k=el.dataset.ideas;paint(el,[...new Set(lists[k])].filter(x=>x!==d[k]).map((x,i)=>'<button type=button data-idea="'+esc(x)+'" data-for='+k+' data-key="'+k+i+'">'+esc(x)+'</button>').join(''))}
 const l=look(d);
 if($('lForm').querySelector('#lSchemes'))paint($('lSchemes'),Object.entries(designs[d.template].sets).map(([n,s])=>'<button type=button data-scheme='+n+' data-key=c'+n+' aria-pressed='+(d.scheme===n&&!d.accentB)+'><span>'+[0,2,4].map(i=>'<i style="background:'+s[i]+'"></i>').join('')+'</span>'+n+'</button>').join(''));
 if(step===2){
 for(const [id,v] of [['lPrimary',l.accent],['lSecond',l.pop]])if($(id)!==document.activeElement)$(id).value=v;
 paint($('lTypes'),Object.entries(typeNames).map(([k,name])=>{const x=designs[k];return '<button type=button data-type='+k+' data-key=t'+k+' aria-pressed='+((d.typeset||d.template)===k)+'><span style="font:'+x.weight+' 25px/1.15 '+esc('"'+x.head+'"')+',serif">'+esc((d.brand||'Your name').slice(0,22))+'</span><small>'+name+'</small></button>'}).join(''));
 paintHero(d)
 }
 if(step===3)paintProducts(d);
 if(step===4)paint($('lThemes'),stylePresets.map(s=>{const x=look({template:s.template,scheme:s.scheme,typeset:s.typeset}),on=d.template===s.template;return '<button type=button data-style='+s.key+' data-key=h'+s.key+' aria-pressed='+on+' style="background:'+x.bg+';color:'+x.ink+';font:'+x.design.weight+' 17px/1.1 '+esc('"'+x.design.head+'"')+',serif"><i style="background:'+x.accent+'"></i>'+s.name+'</button>'}).join(''));
 if(step===5)paintReady(d,r)
}
const photoTile=(name,pressed,label)=>'<button type=button data-photo-name='+name+' data-key="p'+name+'" aria-pressed='+pressed+' aria-label="Use sample photo: '+esc(label)+'"><img src="'+sampleSrc(name)+'" alt="" loading=lazy decoding=async></button>';
// Without a category, one photo from each of a few different ones, so nobody is taken for a candle maker.
const suggested=d=>{const c=closestKind(d);return c?launchPhotosOf(c):['craft','lessons','food','outdoors','pets','plants'].map(k=>categoryOf(k).photo)};
function paintHero(d){
 const list=galleryOf(d),mine=list.filter(u=>!sampleNameOf(u)).length,own=mine>0&&d.media==='custom',now=frames(d)[0]||'',name=sampleNameOf(now),names=suggested(d).slice(0,5),full=mine>=photoKeys.length;
 paint($('lHero'),(own?photoBoard(list,coverOf(d)):'')+'<div class=photoRow><label class="btn addPhoto'+(full?' full':'')+'" for=lUpload>'+icon(launchIcons.plus)+'<span>'+(mine?'Add more':'Your photos')+'</span></label><input class=hide type=file id=lUpload multiple accept="image/jpeg,image/png,image/webp" aria-describedby=lRoom'+(full?' disabled':'')+'>'+(mine&&!own?'<button type=button data-minephotos data-key=mine>Use my photos</button>':'')+(now&&!own&&!names.includes(name)?'<button type=button aria-pressed=true disabled aria-label="The picture in use"><img src="'+now+'" alt=""></button>':'')+names.map(n=>photoTile(n,n===name,sampleAlt(n))).join('')+'<button type=button data-drawing data-key=drawing aria-pressed='+!now+'>Drawing</button></div><small id=lRoom>'+roomText(mine)+' The others here are samples.</small>')
}

// Products.
const kindName=k=>productKinds.find(x=>x[0]===k)?.[1]||'';
const priceOf=(d,p,i)=>i?p.priceText||'Price on request':cost(d);
function paintProducts(d){
 const list=products(d),c=categoryOf(d.category);
 if(productForm)return paintProductForm(d,list);
 $('lProducts').formFor=null;
 paint($('lProducts'),(list.length?'<ul class=goodsList>'+list.map((p,i)=>'<li><div class=thumb>'+productArt(d,p.photo||i?p:{...p,photo:photoSource(d),cut:isCut(d,photoSource(d))})+'</div><div class=what><b>'+esc(p.name)+'</b><span>'+esc(priceOf(d,p,i))+'</span><small>'+[i?'':'Main product',kindName(p.kind),p.group].filter(Boolean).map(esc).join(' · ')+'</small></div><div class=does><button type=button data-product=star data-at='+i+' data-key=f'+i+' aria-pressed='+p.featured+' aria-label="Feature '+esc(p.name)+'" title=Feature>'+icon(launchIcons.star)+'</button><button type=button data-product=edit data-at='+i+' data-key=e'+i+' aria-label="Edit '+esc(p.name)+'" title=Edit>'+icon(launchIcons.edit)+'</button><button type=button data-product=copy data-at='+i+' data-key=d'+i+' aria-label="Duplicate '+esc(p.name)+'" title=Duplicate>'+icon(launchIcons.copy)+'</button>'+(i?'<button type=button data-product=main data-at='+i+' data-key=m'+i+' aria-label="Make '+esc(p.name)+' the main product" title="Make it the main product">'+icon(launchIcons.top)+'</button>':'')+'<button type=button data-product=remove data-at='+i+' data-key=x'+i+' aria-label="Remove '+esc(p.name)+'" title=Remove>'+icon(launchIcons.bin)+'</button></div></li>').join('')+'</ul>':'<div class=noGoods><p>'+(c?'Add your own, or borrow a few to see how it looks.':'Add your first product. A name is enough to begin.')+'</p></div>')
 +'<div class=goodsAdd><button type=button class=primary data-product=add data-key=add>'+icon(launchIcons.plus)+'Add a product</button>'+(list.length?'':'<button type=button data-product=samples data-key=samples>Use sample products</button>')+''+(list.length?'<button type=button data-coach=catalog data-key=coach>Check my catalog</button>':'')+'<label class=money>Currency<select id=lCurrency data-pick=currency>'+currencies.map(([code])=>'<option'+(code===d.currency?' selected':'')+'>'+code+'</option>').join('')+'</select></label></div>'+errorOf('products')+(list.some(p=>isSampleProduct(p))?'<p class=lNote>These include sample products. Rename or replace them before you launch.</p>':''))
}
function openProduct(at){
 const d=fields(),list=products(d),p=list[at];
 productForm={at:p?at:-1,was:p||null,draft:p?{...p}:{name:'',price:'',unit:d.sells==='services'?'per hour':'',description:'',group:'',kind:kindForSells(d.sells),featured:!featuredOf(list).length,photo:'',cut:false,url:'',included:'',choices:'',facts:''}};
 render();$('p-name').focus({preventScroll:true});$('lForm').scrollTop=0;$('launch').scrollTop=0
}
// Built once for each product, so typing never loses its place. Only the picture and the choices are drawn again.
function paintProductForm(d,list){
 const f=productForm,p=f.draft,home=$('lProducts');
 if(home.formFor!==f){
 home.formFor=f;home.painted=undefined;const field=(k,label,html)=>'<div class=lBox><label for=p-'+k+'>'+label+'</label>'+html+errorOf('p-'+k)+'</div>',tags=' data-draft=',units=p.unit&&!productUnits.includes(p.unit)?[...productUnits,p.unit]:productUnits;
 home.innerHTML='<div class=goodForm role=group aria-label="'+(f.was?'Edit product':'New product')+'"><h2>'+(f.was?'Edit product':'New product')+'</h2>'+field('name','Name','<input id=p-name'+tags+'name maxlength='+nameRoom+' aria-describedby=lErr-p-name>')
 +'<div class=lPair>'+field('price','Price','<input id=p-price'+tags+'price inputmode=decimal maxlength=10 placeholder="24" aria-describedby=lErr-p-price>')+field('unit','Price is for','<select id=p-unit'+tags+'unit>'+units.map(u=>'<option value="'+esc(u)+'">'+(esc(u)||'one item')+'</option>').join('')+'</select>')+'</div>'
 +field('description','Description','<textarea id=p-description rows=2'+tags+'description maxlength='+descriptionRoom+' aria-describedby=lErr-p-description></textarea>')
 +'<div class=lChoice role=group aria-label="Kind of product"><div id=pKinds class=pills></div></div>'
 +field('group','Category','<input id=p-group'+tags+'group maxlength='+groupRoom+' list=pGroups placeholder="For the table" aria-describedby=pGroupHint><datalist id=pGroups>'+groupsOf(list).map(g=>'<option value="'+esc(g)+'">').join('')+'</datalist><small id=pGroupHint>Buyers can look at one at a time. Put a comma between two.</small>')
 +'<div class=lChoice role=group aria-label=Photo><h3>Photo</h3><div id=pPhotos class=photoRow></div>'+errorOf('p-photo')+'</div>'
 +'<label class=lCheck><input type=checkbox id=p-featured><span>Feature it at the top of the shop</span></label>'
 +(f.at===0||!list.length?field('included','What is included <span class=opt>optional</span>','<textarea id=p-included rows=3'+tags+'included maxlength=1200 placeholder="One per line"></textarea>'):'')
 +moreBox('Choices and details',field('choices','What buyers choose <span class=opt>optional</span>','<textarea id=p-choices rows=2'+tags+'choices maxlength=1200 placeholder="Size: Small, Large +6" aria-describedby="lErr-p-choices pChoicesHint"></textarea><small id=pChoicesHint>One kind per line. A plus and a number costs more. The choice goes into the email order.</small>')+field('facts','Facts <span class=opt>optional</span>','<textarea id=p-facts rows=3'+tags+'facts maxlength=1200 placeholder="22 cm across" aria-describedby=pFactsHint></textarea><small id=pFactsHint>One per line. To show a page from inside, write Sample: and put a slash between its lines.</small>'))
 +field('url','Checkout link <span class=opt>optional</span>','<input id=p-url type=url'+tags+'url maxlength=300 placeholder="https://" aria-describedby=lErr-p-url>')
 +'<div class=formEnd><button type=button class=primary data-product=save>Save product</button><button type=button data-product=cancel>Cancel</button></div></div>';
 for(const el of home.querySelectorAll('[data-draft]'))el.value=p[el.dataset.draft]||'';$('p-featured').checked=p.featured;for(const id of ['pKinds','pPhotos'])$(id).painted=undefined
 }
 paint($('pKinds'),productKinds.map(([k,name])=>'<button type=button data-kind='+k+' data-key=k'+k+' aria-pressed='+(p.kind===k)+'>'+name+'</button>').join(''));
 const name=sampleNameOf(p.photo),names=suggested(d).slice(0,6),shared=galleryOf(d).filter(u=>!sampleNameOf(u)),cover=!p.photo&&(f.at===0||!list.length)&&mainPicture(d);
 paint($('pPhotos'),'<label class="btn addPhoto" for=pUpload>'+icon(launchIcons.plus)+'<span>Your photo</span></label><input class=hide type=file id=pUpload accept="image/jpeg,image/png,image/webp">'+(p.photo&&!names.includes(name)?'<button type=button aria-pressed=true disabled aria-label="The photo in use"><img src="'+p.photo+'" alt=""></button>':'')+shared.map((u,i)=>'<button type=button data-gallery='+i+' data-key=q'+i+' aria-label="Use your photo '+(i+1)+' here"><img src="'+u+'" alt=""></button>').join('')+names.map(n=>photoTile(n,n===name,sampleAlt(n))).join('')+(p.photo?'<button type=button data-nophoto data-key=nophoto>No photo</button>':'')+(cover?'<small class=wide>Your cover photo already shows here. Add another only if you want a different picture of this product.</small>':shared.length?'<small class=wide>Your own photos are here too, so you never have to add one twice.</small>':''))
}
function draftList(d){
 const list=products(d),f=productForm;if(!f)return list;
 const p={...f.draft,name:capital(tidyName(f.draft.name)),price:String(f.draft.price).trim().replace(/^\./,'0.'),url:f.draft.url.trim(),description:f.draft.description.trim(),group:f.draft.group.replace(/\s+/g,' ').trim(),included:f.draft.included.trim(),choices:(f.draft.choices||'').trim(),facts:(f.draft.facts||'').trim()};
 // A line written by hand stays as it was unless its own parts changed.
 if(p.line&&f.was&&['name','price','unit','url'].some(k=>p[k]!==f.was[k]))delete p.line;
 if(f.at<0)list.push(p);else list[f.at]=p;return list
}
function saveList(d,list,text=''){
 const bad=listIssue(list);if(bad){showErrors([['products',bad]]);say(bad);return false}
 const was=products(d)[0],now=list[0],moved=was&&now&&now.url&&sameName(was.name,now.name)&&now.url===was.url&&(now.price!==was.price||now.unit!==was.unit);
 // The old checkout page would charge the old price.
 if(moved){now.url='';text='The price changed, so the checkout link was removed. Add the one that matches.'}
 putFields(writeProducts(d,list));say(text);return true
}
function saveProduct(){
 const d=fields(),f=productForm;if(!f)return true;
 const list=draftList(d),p=list[f.at<0?list.length-1:f.at],issues=productIssues(d,p,list.filter(x=>x!==p)).map(([k,text])=>['p-'+k,text]);
 // Eight photos fit. One more would push another product's photo out.
 if(p.photo&&list.filter(x=>x.photo).length>photoRoom(d))issues.push(['p-photo','There is room for '+photoRoom(d)+' product photos. Remove one first.']);
 showErrors(issues);if(issues.length)return false;
 const bad=listIssue(list);if(bad){showErrors([['p-name',bad]]);return false}
 if(d.sampleBusiness&&f.at===0&&!sameName(p.name,f.was.name)&&p.included===f.was.included)p.included='';
 productForm=null;saveList(d,list,f.was?'Product saved.':'Product added.');$('lProducts').querySelector('[data-key="e'+(f.at<0?list.length-1:f.at)+'"]')?.focus();return true
}
// Photos of colors and scents share the same eight places.
const photoRoom=d=>shotKeys.length-shotSlots(d).filter(s=>s.name&&!products(d).some(p=>sameName(p.name,s.name))&&photoNames(d).some(n=>sameName(n,s.name))).length;
const draftTouched=()=>Boolean(productForm)&&(productForm.was?['name','price','unit','description','group','kind','featured','photo','url','included','choices','facts'].some(k=>productForm.draft[k]!==productForm.was[k]):['name','price','description','group','photo','url','included','choices','facts'].some(k=>productForm.draft[k]));
// Leaving with a product open keeps it when it is fine, and says what is wrong when it is not.
function settleProduct(){if(!productForm)return true;if(!draftTouched()){productForm=null;return true}return saveProduct()}
async function productAction(what,at){
 const d=fields(),list=products(d);
 if(what==='add')return list.length<mostProducts?openProduct(-1):say('There is room for '+mostProducts+' products on one page.');
 if(what==='edit')return openProduct(at);
 if(what==='cancel'){const back=productForm.at;productForm=null;render();$('lProducts').querySelector('[data-key='+(back<0?'add':'e'+back)+']')?.focus();return}
 if(what==='save')return saveProduct();
 if(what==='star'){
 if(!list[at].featured&&list.filter(p=>p.featured).length>=mostFeatured)return say('Up to three products can be featured. Take one off first.');
 list[at].featured=!list[at].featured;return saveList(d,list)
 }
 if(what==='copy'){
 if(list.length>=mostProducts)return say('There is room for '+mostProducts+' products on one page.');
 const copy={...list[at],name:copyName(list[at].name,list),url:'',featured:false,line:undefined};let note='Copied.';
 if(copy.photo&&list.filter(p=>p.photo).length>=photoRoom(d)){copy.photo='';note='Copied without its photo. There is room for '+photoRoom(d)+' photos.'}
 list.splice(at+1,0,copy);if(saveList(d,list,note))$('lProducts').querySelector('[data-key=e'+(at+1)+']')?.focus();return
 }
 if(what==='main'){const [p]=list.splice(at,1);list.unshift(p);if(saveList(d,list,p.name+' is now the main product.'))$('lProducts').querySelector('[data-key=e0]')?.focus();return}
 if(what==='remove'){const [p]=list.splice(at,1);saveList(d,list,p.name+' removed. Undo brings it back.');($('lProducts').querySelector('[data-key=e'+Math.min(at,list.length-1)+']')||$('lProducts').querySelector('[data-key=add]'))?.focus();return}
 if(what==='samples'&&!launchBusy){
 launchBusy=true;say('Adding sample products…');const index=active,c=closestKind(d)||launchCategories[0];
 try{const urls=await loadSamples(launchPhotosOf(c)),now=fields();await keepPhotos([...urls.values()].map(picture=>({picture})));if(active!==index||products(fields()).length)return;putFields({...(frames(now).length?{}:galleryPatch(c,urls)),...writeProducts(now,sampleList(c,urls))});say('Sample products added. Change them to yours.')}finally{launchBusy=false}
 }
}

// Writes several fields as one step to undo.
function putFields(patch){
 lastEdit=['',0];
 for(const k in patch)$(k).value=patch[k];
 $('review').value='';$('tested').value='';render()
}
function showErrors(list){
 for(const el of $('lForm').querySelectorAll('[data-error]')){const hit=list.find(([k])=>k===el.dataset.error);el.textContent=hit?hit[1]:'';const input=$('lForm').querySelector('#l-'+el.dataset.error+',#'+CSS.escape(el.dataset.error));if(input)hit?input.setAttribute('aria-invalid','true'):input.removeAttribute('aria-invalid')}
 const first=list[0]&&$('lForm').querySelector('#l-'+list[0][0]+',#'+CSS.escape(list[0][0])+',[data-key=add]');if(first){first.closest('details')?.setAttribute('open','');first.focus();first.scrollIntoView({block:'center'})}
}
function goStep(n){
 const d=fields(),now=+d.launchStep;if(n===now||!settleProduct())return;
 for(let s=now;s<n;s++){const bad=stepIssues(s,fields());if(bad.length){if(s!==+$('launchStep').value){$('launchStep').value=String(s);render()}return showErrors(bad)}}
 document.body.classList.remove('peeking');say('');$('launchStep').value=String(Math.min(5,Math.max(1,n)));render()
}
// The preview and the lists of things to do lead here. It opens the step that holds the field.
const launchHome={brand:1,who:1,sells:1,category:1,bizType:1,style:2,voice:2,photos:2,headline:2,item:3,price:3,others:3,details:3,collections:3,products:3,choices:3,basket:3};
function launchEdit(k){
 document.body.classList.remove('peeking');const product=/^product(\d+)$/.exec(k),here=!product&&launchField(k);
 const at=product?+product[1]:['item','price','choices'].includes(k)?0:-1,step=here?+fields().launchStep:at>=0?3:launchHome[k]||(k==='closing'||$(k)?4:3);
 if(step!==+fields().launchStep){goStep(step);if(+fields().launchStep!==step)return}
 if(at>=0){if(productForm&&!settleProduct())return;if(products(fields())[at])openProduct(at);return}
 const el=launchField(k)||$('lForm').querySelector({style:'[data-style]',photos:'#lHero button',products:'[data-key=add]'}[k]||'[data-set="'+k+'"]');if(!el)return;
 el.closest('details')?.setAttribute('open','');el.focus({preventScroll:true});el.scrollIntoView({block:'center'});const box=el.closest('.lBox,.lChoice');if(box){box.classList.add('flash');setTimeout(()=>box.classList.remove('flash'),1200)}
}

// The page beside the form. Until there is a product, it borrows the samples of the chosen category and says so.
function borrowed(d){
 const c=closestKind(d)||launchCategories[0],names=launchPhotosOf(c),urls=new Map(names.filter(n=>sampleReady.has(n)).map(n=>[n,sampleReady.get(n)]));
 if(urls.size<names.length&&borrowed.asked!==c.key){borrowed.asked=c.key;loadSamples(names).then(got=>{if(got.size)refresh()})}
 const lent={...d,brand:d.brand||'Your business',headline:d.headline||c.sample.headline,subhead:d.subhead||c.sample.subhead,about:d.about||c.sample.about,...(frames(d).length?{}:galleryPatch(c,urls))};
 return {...lent,...writeProducts(lent,sampleList(c,urls)),callout:d.callout}
}
function paintPreview(d,step){
 let shown=d,note='';
 if(productForm){const list=draftList(d),p=list[productForm.at<0?list.length-1:productForm.at];if(!productIssues(d,p,list.filter(x=>x!==p)).length&&!listIssue(list))shown={...d,...writeProducts(d,list)}}
 if(!products(shown).length&&step<4){shown=borrowed(d);note='Sample products and words, until you add yours.'}
 $('lSample').textContent=note;$('lSample').hidden=!note;$('lWide').setAttribute('aria-pressed',!launchPhone);$('lPhone').setAttribute('aria-pressed',launchPhone);
 $('lView').style.background=look(shown).name==='Nocturne'?look(shown).soft:mix(look(shown).soft,look(shown).accent,.2);
 if(!launchFrame){$('lDevice').innerHTML='<iframe title="Preview of your storefront. Choose any text to change it." sandbox="allow-same-origin"></iframe>';launchFrame=$('lDevice').querySelector('iframe')}
 if(launchFrame){putFrame(launchFrame,page(shown,true),wirePage);fitLaunch()}
}
// Each step opens the page at the part it changes.
function showPart(step){
 const doc=launchFrame?.live&&launchFrame.contentDocument;if(!doc)return;
 const at=step===3&&doc.getElementById('more');if(at)at.scrollIntoView();else doc.defaultView.scrollTo(0,0)
}
function fitLaunch(){
 if(!launchOpen||!launchFrame?.style)return;
 const stage=$('lStage'),W=stage.clientWidth,H=stage.clientHeight;if(!W||!H)return;
 const small=W<560,phone=launchPhone||small,width=phone?small?W:390:1280,scale=small?1:phone?Math.min(1,(H-36)/800):Math.min(1,W/1280),tall=small?H:phone?800:H/scale;
 Object.assign(launchFrame.style,{width:width+'px',height:tall+'px',transform:scale===1?'':'scale('+scale+')'});
 Object.assign($('lDevice').style,{width:width*scale+'px',height:tall*scale+'px'});$('lDevice').className=phone&&!small?'phone':''
}
if(typeof ResizeObserver==='function')new ResizeObserver(fitLaunch).observe($('lStage'));

// The last step: what there is, what is missing, and what to do with it.
const ring=score=>'<svg class=ring viewBox="0 0 120 120" aria-hidden=true><circle cx=60 cy=60 r=52 /><circle cx=60 cy=60 r=52 pathLength=100 stroke-dasharray="'+score+' 100" class=on /></svg>';
function paintReady(d,r){
 const list=products(d),l=look(d),c=categoryOf(d.category),kinds=productKinds.map(([k,name])=>[list.filter(p=>p.kind===k).length,name.toLowerCase()]).filter(x=>x[0]),task=x=>'<li><span>'+esc(x.label)+'</span></li>';
 paint($('lReady'),'<div class=scoreCard>'+ring(r.score)+'<div><strong>'+r.score+'%</strong><b>'+(r.score===100?'Everything on the list is done.':r.missing.length+(r.missing.length===1?' thing':' things')+' left on the list.')+'</b><small>Counts what you filled in. It does not predict sales.</small></div></div>'
 +'<button type=button data-coach=next data-key=coach class=askNext>Ask the assistant what is next</button>'+(r.next.length?'<h2>Do these next</h2><ul class=nextList>'+r.next.slice(0,3).map(x=>'<li><button type=button data-todo="'+x.field+'" data-at="'+x.step+'" data-key="n'+x.id+'"><i>+'+x.points+'</i><span>'+esc(x.label)+'</span></button></li>').join('')+'</ul>':'')
 +'<ul class=parts>'+r.groups.map(g=>'<li><button type=button data-step='+g.step+' data-key=g'+g.step+'><span>'+g.name+'</span><b>'+g.percent+'%</b></button><progress max=100 value='+g.percent+' aria-label="'+g.name+'"></progress></li>').join('')+'</ul>'
 +'<div class=lPair><details class=lMore><summary>Done ('+r.done.length+')</summary><ul class="todo ok">'+r.done.map(task).join('')+'</ul></details><details class=lMore><summary>Still missing ('+r.missing.length+')</summary><ul class=todo>'+r.missing.map(task).join('')+'</ul></details></div>'
 +'<div class=idCard style="background:'+l.bg+';color:'+l.ink+'"><img src="'+logoSrc(d,96)+'" alt=""><div><strong style="font:'+l.design.weight+' 27px/1.1 '+esc('"'+l.design.head+'"')+',serif">'+esc(d.brand)+'</strong><span>'+esc([businessTypes.find(b=>b[0]===d.bizType)?.[1],c?.name,d.who&&'for '+d.who].filter(Boolean).join(', '))+'</span></div><div class=styleDots>'+[l.accent,l.pop,l.soft,l.ink].map(x=>'<i style="background:'+x+'"></i>').join('')+'</div></div>'
 +'<h2>'+list.length+(list.length===1?' product':' products')+'</h2><p class=lLead>'+kinds.map(([n,name])=>n+' '+(n===1?name:name.replace(/(product|download|service)$/,'$1s'))).join(', ')+'</p><ul class=shelf>'+list.map((p,i)=>'<li>'+productArt(d,p.photo||i?p:{...p,photo:photoSource(d),cut:isCut(d,photoSource(d))})+'<b>'+esc(p.name)+'</b><small>'+esc(priceOf(d,p,i))+'</small></li>').join('')+'</ul>'
 +'<h2>Before you share it</h2><label class=lCheck><input type=checkbox data-confirm=review data-key=review'+(d.review==='yes'?' checked':'')+'><span>I read every word on the page</span></label><label class=lCheck><input type=checkbox data-confirm=tested data-key=tested'+(d.tested==='yes'?' checked':'')+'><span>I opened the downloaded page and tested the order button</span></label>'
 +'<h2>Take it with you</h2><div class=takeIt><button type=button class=primary data-take=download data-key=take>Download page and ads</button><button type=button data-take=ads>See the ads</button><button type=button data-take=motion>Watch the promo</button><button type=button data-take=plan>Plan launch week</button><button type=button data-take=cloud>Private cloud</button><button type=button data-take=backup>Back up</button></div>'
 +'<p class=lNote><b>This is not online yet.</b> Launchpress makes the files. You put them on a web host to publish them, and you agree on payment with buyers yourself or through your own checkout link.</p><p class=lNote>Everything is saved in this browser. Your own photos may not fit in the cloud copy on every site. If so, the cloud says it, and a backup file always keeps them.</p>'
 +'<button type=button data-take=board>Open the full editor</button>')
}

// Events. One listener for each kind, because the steps are drawn again and again.
$('lForm').addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.field){setField(el.dataset.field,el.value);const bad=$('lErr-'+el.dataset.field);if(bad?.textContent){bad.textContent='';el.removeAttribute('aria-invalid')}}
 else if(el.dataset.draft){productForm.draft[el.dataset.draft]=el.value;const bad=$('lErr-p-'+el.dataset.draft);if(bad?.textContent){bad.textContent='';el.removeAttribute('aria-invalid')}refresh()}
 else if(el.dataset.color){
 const d=fields(),l=look(d);if(!isHex(el.value))return;
 if(el.dataset.color==='accent')putColors({accent:el.value,accentB:l.pop,scheme:'Custom',...(d.scheme==='Custom'?{}:{paper:l.bg,typeInk:l.ink})});else putColors({accentB:el.value,...(d.scheme?{}:{scheme:Object.keys(designs[d.template].sets)[0]})})
 }
});
// Dragging in a color picker fires many times. The page is still drawn once a frame.
function putColors(patch){for(const k in patch)$(k).value=patch[k];$('review').value='';$('tested').value='';refresh()}
$('lForm').addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='p-featured'){if(el.checked&&products(fields()).filter((p,i)=>p.featured&&i!==productForm.at).length>=mostFeatured){el.checked=false;return say('Up to three products can be featured. Take one off first.')}productForm.draft.featured=el.checked;refresh()}
 else if(el.dataset.pick)setField(el.dataset.pick,el.value);
 else if(el.dataset.confirm){$(el.dataset.confirm).value=el.checked?'yes':'';render()}
 else if(el.type==='file')takeFile(el)
});
async function takeFile(el){
 const files=[...el.files],file=files[0],index=active,form=productForm,hero=el.id==='lUpload',at=hero?'photos':'p-photo';el.value='';if(!file)return;
 $('lErr-'+at).textContent='';say('Preparing '+(files.length>1?photoCount(files.length):'your photo')+'…');
 if(hero){el.disabled=true;try{await addGallery(files,(text,bad)=>{say(text);if($('lErr-photos'))$('lErr-photos').textContent=bad})}finally{el.disabled=false;render()}return}
 try{
 const url=await compressPhoto(file,shotSteps,shotMost);await keepPhotos([{picture:url}]);
 if(active!==index||form!==productForm)return;say('Photo added.');usePhoto(url,hero)
 }catch(err){say('');if($('lErr-'+at))$('lErr-'+at).textContent=(photoWhy[err.message]?'“'+file.name+'” '+photoWhy[err.message]+'.':'The photo could not be added. Choose a JPG, PNG or WebP photo up to 12 MB.')}
}
function usePhoto(url,hero=!productForm){
 if(!hero){Object.assign(productForm.draft,{photo:url,cut:false});return refresh()}
 // One sample makes room for the next. A photo of the seller's own always stays.
 const d=fields(),list=galleryOf(d),cover=coverOf(d);
 if(!list.includes(url)){
 if(cover&&sampleNameOf(cover))list.splice(list.indexOf(cover),1,url);
 else if(list.length>=photoKeys.length)return say(roomText(list.length));
 else{list.push(url);if(cover)say('The sample is your cover now. Your own photos are still here.')}
 }
 writeGallery(list,url)
}
// A gallery photo in the smaller size products have.
async function smallCopy(d,url){
 if(isCut(d,url))return packClear((await pixels(url,640)).c,true);
 return compressPhoto(new Blob([photoBytes(url)],{type:url.slice(5,url.indexOf(';'))}),shotSteps,shotMost)
}
$('lForm').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const x=b.dataset,d=fields();
 if(x.set){
 const on=d[x.set]===x.value,patch={[x.set]:on?'':x.value};
 // Until a style is picked, the page wears the one that suits the category.
 if(x.set==='category'&&!d.scheme&&!on){const s=styleOf(categoryOf(x.value).style);patch.template=s.template;patch.typeset=s.typeset}
 return putFields(patch)
 }
 if(x.style)return putFields(stylePatch(styleOf(x.style)));
 if(x.scheme)return putFields({scheme:x.scheme,accentB:''});
 if(x.type)return putFields({typeset:x.type===d.template?'':x.type});
 if(x.idea){putFields({[x.for]:x.idea});launchField(x.for)?.focus({preventScroll:true});return}
 if(x.product)return productAction(x.product,+x.at);
 if(x.kind){productForm.draft.kind=x.kind;return render()}
 if('nophoto' in x){Object.assign(productForm.draft,{photo:'',cut:false});return render()}
 if(x.photodo)return photoAction(b,$('lHero'),readGallery,writeGallery,(text,bad)=>{say(text);if($('lErr-photos'))$('lErr-photos').textContent=bad});
 if('minephotos' in x)return putFields({media:'custom',cover:'0'});
 if(x.gallery){
 const form=productForm,src=galleryOf(d).filter(u=>!sampleNameOf(u))[+x.gallery];if(!src)return;
 try{const url=await smallCopy(d,src);await keepPhotos([{picture:url}]);if(form===productForm&&form){Object.assign(form.draft,{photo:url,cut:isCut(d,src)});render()}}catch{say('That photo could not be used here. Try another.')}return
 }
 if('drawing' in x)return putFields({media:'art'});
 if(x.photoName){
 const index=active,form=productForm;b.setAttribute('aria-busy','true');
 try{const url=await samplePhoto(x.photoName);await keepPhotos([{picture:url}]);if(active===index&&form===productForm&&launchOpen)usePhoto(url)}catch{say('That photo could not be loaded. Check your connection and try again.')}finally{b.removeAttribute('aria-busy')}return
 }
 if(x.step)return goStep(+x.step);
 if(x.todo)return launchEdit(x.todo==='products'?weakProduct(d):x.todo);
 if(x.take)takeLaunch(x.take)
});
// The first product that still misses something the score asks for.
function weakProduct(d){const at=products(d).findIndex(p=>!(goodPrice(p.price)||p.priceText)||!p.description||!pictureOf(d,p)||isSampleProduct(p));return at<0?'products':'product'+at}
function takeLaunch(what){
 if(what==='download')return $('download').click();
 if(what==='backup')return $('backup').click();
 if(what==='cloud')return $('cloudButton').click();
 closeLaunch(what)
}
$('lSteps').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goStep(+b.dataset.step)});
$('lNext').onclick=()=>goStep(+fields().launchStep+1);
$('lBack').onclick=()=>{const at=+fields().launchStep;if(at>1)return goStep(at-1);openLaunch()};
$('lUndo').onclick=()=>{productForm=null;$('undo').click();say('Undone.')};
$('lExit').onclick=()=>{
 if(!leaveProduct())return;
 closeLaunch()
};
$('lWide').onclick=()=>{launchPhone=false;render()};$('lPhone').onclick=()=>{launchPhone=true;render()};
$('lPeek').onclick=()=>{document.body.classList.add('peeking');later(fitLaunch);$('lUnpeek').focus()};
$('lUnpeek').onclick=()=>{document.body.classList.remove('peeking');$('lPeek').focus()};
$('lStart').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||launchBusy)return;
 if(!samplesDone){launchBusy=true;$('lStartNote').textContent='Loading the photos…';return withSamples(()=>{launchBusy=false;$('lStartNote').textContent='';if(launchStarting)startFrom(b)})}
 startFrom(b)
});
function startFrom(b){
 if('scratch' in b.dataset)return newLaunch(launchBase());
 if(b.dataset.sample)return startSample(b.dataset.sample,b);
 if(b.dataset.resume){launchStarting=false;launchShown=0;openProject(+b.dataset.resume)}
}
$('startLaunch').onclick=$('startLaunchEnd').onclick=openLaunch;
$('launchButton').onclick=()=>{$('more').open=false;openLaunch()};$('guideButton').onclick=()=>resumeLaunch();
document.addEventListener?.('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('peeking')&&!document.querySelector('dialog[open]'))$('lUnpeek').click()});
let launchToast;
if(typeof MutationObserver==='function')new MutationObserver(()=>{clearTimeout(launchToast);if($('lStatus').textContent)launchToast=setTimeout(()=>say(''),7000)}).observe($('lStatus'),{childList:true,characterData:true,subtree:true});
