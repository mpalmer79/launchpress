// The launch board: everything a shop gets, side by side and alive, and the files made from it.
let welcomed=false,reelClock=0;
const easy=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const tile=(name,label,open,inner)=>'<div class="tile t-'+name+'">'+inner+'<button type=button class=over data-open='+open+' aria-label="'+label+'"></button></div>';
const boardHtml=()=>'<div class=boardHead><div><h1 id=boardTitle></h1><p id=boardNote></p></div><div class=boardTools><button type=button id=boardShuffle><svg class=ic aria-hidden=true><use href="#i-spark"/></svg>Surprise me</button><button type=button id=boardSave>Save board</button></div></div><div class=board>'
 +tile('page','Open the page','web','<iframe tabindex=-1 title="Page on a computer" sandbox="allow-same-origin"></iframe>')
 +tile('phone','Open the phone view','phone','<div class=handset><iframe tabindex=-1 title="Page on a phone" sandbox="allow-same-origin"></iframe></div>')
 +tile('ad1','Open the ads','ads','<canvas data-ad=headline width=1080 height=1244></canvas>')
 +tile('promo','Open the promo','motion','<canvas id=boardPromo width=1280 height=720></canvas><span class=reelName id=boardReel></span>')
 +tile('world','See it on the street','world','<canvas data-world=street></canvas>')+tile('world','See it at a market','world','<canvas data-world=stall></canvas>')
 +tile('card','Open things to print','print','<canvas data-paper=card></canvas><canvas data-paper=cardback></canvas>')+'<div class="tile t-logo" id=boardLogo></div><div class="tile t-colors" id=boardColors></div><div class="tile t-type" id=boardType></div></div>';
function showBoard(d){
 const stage=$('stage'),l=look(d),m=adModel(d,0),run=++adRun,fresh=stage.className!=='boardView';
 stage.className='boardView';if(fresh)stage.painted='';
 paint(stage,boardHtml());if(!stage.querySelector('iframe'))return;
 stage.querySelector('.board').className='board'+(welcomed?' deal':'');
 for(const [k,v] of Object.entries({bg:l.bg,ink:l.ink,accent:l.accent,soft:l.soft,on:l.onAccent}))stage.style.setProperty('--b-'+k,v);
 $('boardTitle').textContent=(d.brand||(briefOf(d)?'Your page':'Your shop'))+(welcomed?' is ready':'');$('boardNote').textContent='Change a look, a color or a word and all of it follows. Open the page to edit it directly.';
 const html=page(d,true);for(const f of stage.querySelectorAll('iframe'))putFrame(f,html,stillPage);
 paint($('boardLogo'),'<img alt="Logo mark"'+(ownLogo(d)?' class=own':'')+' src="'+logoSrc(d)+'"'+(logoPlate(d,l.bg)?' style="background:'+logoPlate(d,l.bg)+';padding:12px;border-radius:12px"':'')+'>'+(d.logo==='Only'?'':'<b style="font-family:'+esc('"'+l.design.head+'"')+';font-weight:'+l.design.weight+(l.design.caps?';text-transform:uppercase':'')+'">'+esc(d.brand||'Your shop')+'</b>')+'<button type=button data-key=logo id=logoSave>Save logo</button>');
 paint($('boardColors'),[l.bg,l.ink,l.accent,l.soft,l.pop].map((c,i)=>'<button type=button data-key=h'+i+' data-hex="'+esc(c)+'" style="background:'+esc(c)+';color:'+readable(c,'#ffffff','#111111')+'" aria-label="Copy color '+esc(c)+'">'+esc(c)+'</button>').join(''));
 paint($('boardType'),'<span style="font-family:'+esc('"'+l.design.head+'"')+';font-weight:'+l.design.weight+'">'+(l.design.caps?'AA':'Aa')+'</span><small>'+esc(l.design.head)+(l.design.body!==l.design.head?' with '+esc(l.design.body):'')+'</small>');
 let raf=0,stopped=false;disposeMotion=()=>{stopped=true;cancelAnimationFrame(raf)};
 readyModel(m).then(images=>{
 if(stopped||run!==adRun)return;
 printTools(d).then(draw=>{if(!stopped&&run===adRun)for(const c of stage.querySelectorAll('canvas[data-paper]'))draw(c,c.dataset.paper)}).catch(()=>{});
 sceneTools(d).then(draw=>{if(!stopped&&run===adRun)for(const c of stage.querySelectorAll('canvas[data-world]'))draw(c,c.dataset.world)}).catch(()=>{});
 for(const c of stage.querySelectorAll('canvas[data-ad]'))drawStudio(c,{...m,w:c.width,h:c.height},images,c.dataset.ad);
 }).catch(()=>{$('status').textContent='A photo could not be drawn. Choose another main photo.'});
 // Every kind of video this shop can have, one after the other, starting with the one in the Promo tab.
 const kinds=reelsFor(d),first=Math.max(0,kinds.findIndex(([id])=>id===(d.reel==='Tour'?'Reveal':d.reel))),show=[...kinds.slice(first),...kinds.slice(0,first)].map(([id,label])=>({label,m:{...reelModel(d,3,id),w:1280,h:720}}));
 Promise.all(show.map(x=>readyModel(x.m))).then(sets=>{
 if(stopped||run!==adRun)return;const screen=$('boardPromo'),name=i=>{const text=show[i].label;if($('boardReel').textContent!==text)$('boardReel').textContent=text};
 if(easy()){name(0);return drawMovie(screen,show[0].m,sets[0],show[0].m.still||1.6)}
 if(welcomed)reelClock=performance.now()-300;const total=show.reduce((n,x)=>n+x.m.duration,0);
 // Half speed frames are plenty for a small tile and keep phones cool. The clock carries on through edits.
 let last=0;(function loop(now){if(stopped)return;if(now-last>32){last=now;let t=(performance.now()-reelClock)/1000%total,i=0;while(i<show.length-1&&t>=show[i].m.duration)t-=show[i++].m.duration;name(i);drawMovie(screen,show[i].m,sets[i],t)}raf=requestAnimationFrame(loop)})(performance.now())
 }).catch(()=>{})
}
function stillPage(doc){const s=doc.createElement('style');s.dataset.tool='1';s.textContent='html{overflow:hidden}main>section:not(.hero)>*{animation:none!important}';doc.head.append(s);setTimeout(()=>{s.textContent+='.hero .title,.hero .sub,.hero .act,.hero .shot,.hero .shot img,.lpObj,.lpBar{animation:none!important}'},1500)}
$('board').onclick=()=>{tab='board';welcomed=false;$('status').textContent='';render()};

// A new design, color set and headline in one go, as one undo step. Words the seller wrote stay.
function surprise(){
 const d=fields(),pick=list=>list[Math.floor(Math.random()*list.length)],name=pick(Object.keys(designs).filter(n=>n!==d.template)),lines=headlines(d);
 const change=()=>{$('typeset').value=$('accentB').value='';$('template').value=name;$('scheme').value=pick(Object.keys(designs[name].sets));if(lines.includes(d.headline))$('headline').value=pick(lines);welcomed=false;render()};
 if(document.startViewTransition&&!easy())document.startViewTransition(change);else change()
}
$('surprise').onclick=surprise;

async function photoPalette(src,dark){
 const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=src});
 const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d');x.drawImage(img,0,0,72,72);
 return colorsFrom(x.getImageData(0,0,72,72).data,dark)
}
const isDark=name=>name==='Nocturne';
async function takeColors(source,what){
 const d=fields(),at=active,src=source(d);let set=null;
 try{set=await photoPalette(src,isDark(d.template))}catch{}
 if(active!==at||source(fields())!==src)return;
 if(!set){$('status').textContent='This '+what+' has no strong color to use. Try another '+what+'.';return}
 for(const k in set)$(k).value=set[k];$('accentB').value='';setField('scheme','Custom');$('status').textContent='Colors taken from your '+what+'.'
}
$('photoColors').onclick=()=>takeColors(photoSource,'photo');
$('logoColors').onclick=()=>takeColors(ownLogo,'logo');
// Cuts away empty edges, shrinks the logo and notes its average color, so it can get a plate where it would be hard to see.
async function readLogo(f){
 if(f.size>12000000||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error();
 const img=await createImageBitmap(f),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
 try{
 const s=Math.min(1,900/Math.max(img.width,img.height)),w=c.width=Math.max(1,Math.round(img.width*s)),h=c.height=Math.max(1,Math.round(img.height*s));x.drawImage(img,0,0,w,h);
 const p=x.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1,n=0;const sum=[0,0,0];
 for(let i=0;i<p.length;i+=4)if(p[i+3]>24){const at=i/4,px=at%w,py=(at-px)/w;l=Math.min(l,px);r=Math.max(r,px);t=Math.min(t,py);b=Math.max(b,py);n++;for(let k=0;k<3;k++)sum[k]+=p[i+k]}
 if(!n)throw Error();
 const a=r-l+1,d=b-t+1,out=document.createElement('canvas');
 for(const dim of [600,420,300,200]){
 const z=Math.min(1,dim/Math.max(a,d));out.width=Math.max(1,Math.round(a*z));out.height=Math.max(1,Math.round(d*z));out.getContext('2d').drawImage(c,l,t,a,d,0,0,out.width,out.height);
 // Keeps clear areas. Safari returns PNG here, which does too.
 const url=out.toDataURL('image/webp',.92);if(validPhoto(url)&&url.length<160000)return {url,tone:'#'+sum.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join(''),wide:a/d>1.9}
 }
 throw Error()
 }finally{img.close()}
}
$('uploadLogo').onchange=async e=>{
 const file=e.target.files[0],at=active;if(!file)return;e.target.disabled=true;
 try{
 const {url,tone,wide}=await readLogo(file);await keepPhotos([{logoImage:url}]);if(active!==at)return;
 // A wide logo nearly always holds the name already, so the name is not written twice.
 $('logoTone').value=tone;$('logo').value=wide?'Only':'Show';setField('logoImage',url);$('status').textContent='Your logo is on everything now.'
 }catch{$('status').textContent='Choose a JPG, PNG or WebP logo up to 12 MB.'}finally{e.target.disabled=false;e.target.value=''}
};
$('clearLogo').onclick=()=>{$('logoTone').value='';if($('logo').value==='Only')$('logo').value='Show';setField('logoImage','')};

// Photos of the other products and of colors, scents and the like. Each belongs to a name, so it stays with it when lines move. '-' marks a free place.
const sameName=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const shotSlots=d=>{const names=String(d.shotNames||'').split('\n');return shotKeys.map((k,i)=>({key:k,name:validPhoto(d[k])&&names[i]&&names[i]!=='-'?names[i]:''}))};
const shotOf=(d,name)=>{const s=shotSlots(d).find(x=>x.name&&sameName(x.name,name));return s?d[s.key]:''};
const keepNames=slots=>{$('shotNames').value=slots.some(s=>s.name)?slots.map(s=>s.name||'-').join('\n'):''};
let shotFor='',listed=[];
// The products by name, as they were before the latest edit. While the name box is empty, the main one keeps the name it had.
let named=[],namedIn=-1;
const goodsOf=(d,same)=>[d.item||same&&named[0]||'',...offers(d).map(o=>o.name)];
function paintShots(d){
 named=goodsOf(d,namedIn===active);namedIn=active;listed=photoNames(d);const missing=frames(d).length?picksOf(d).filter(c=>!photoChoice(d,c)):[];
 paint($('shots'),listed.map(n=>{const src=shotOf(d,n),key=src&&shotKeys.find(k=>d[k]===src);return '<div>'+(src?'<img alt=""'+(isCut(d,src)?' class=cut':'')+' src="'+src+'">':pictureOf(d,{name:n})?'<img alt="" src="'+mainPicture(d)+'">':'')+'<b>'+esc(n)+(!src&&pictureOf(d,{name:n})?'<small>Uses your cover photo</small>':'')+'</b>'+(src&&!isCut(d,src)?'<button type=button class=link data-lift='+key+' aria-label="Lift '+esc(n)+' off the background">Lift off</button>':'')+'<button type=button class=link data-shot="'+esc(n)+'" aria-label="'+(src?'Remove photo of ':'Add a photo of ')+esc(n)+'">'+(src?'Remove':'Add photo')+'</button></div>'}).join('')+missing.map(c=>'<small>Add a photo for every '+esc(c.name.toLowerCase())+' and your page shows them as pictures.</small>').join(''))
}
// What is written about a product goes with it when it gets a new name.
function renameProduct(d,was,now){
 const flat=x=>x.trim().split(/\s*,\s*/).join(', '),low=x=>flat(x).toLowerCase(),old=low(was),longer=productNames(d).filter(n=>low(n).length>old.length&&low(n).includes(old)).sort((a,b)=>b.length-a.length);
 // "Mug, tall" and "Mug: small" are products of their own, so they are set aside while "Mug" changes.
 const swap=(text,from,to)=>text.replace(RegExp('(^|, )'+from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=, |$)','gi'),(_,start)=>start+to);
 $('details').value=String(d.details||'').split('\n').map(x=>{const line=x.trim(),starts=n=>line.toLowerCase().startsWith(n.trim().toLowerCase()+':');return starts(was)&&!longer.some(starts)?now+line.slice(was.trim().length):x}).join('\n');
 $('collections').value=String(d.collections||'').split('\n').map(x=>{const m=x.match(/^([^:]{1,40}:\s*)(.+)$/);if(!m)return x;let list=flat(m[2]);longer.forEach((n,i)=>{list=swap(list,flat(n),'\u0001'+i+'\u0001')});list=swap(list,flat(was),now);return m[1]+list.replace(/\u0001(\d+)\u0001/g,(_,i)=>longer[i])}).join('\n')
}
// A line edited in place keeps its photo under the new name.
for(const id of ['item','others','choices'])$(id).addEventListener('input',()=>{
 const d=fields(),goods=goodsOf(d,true),before=named,slots=shotSlots(d),move=(was,to)=>{for(const s of slots)if(s.name&&sameName(s.name,was))s.name=to};named=goods;
 if(goods.length===before.length)goods.forEach((to,i)=>{const was=before[i];if(was&&to&&!goods.some(n=>sameName(n,was))){renameProduct({...d,item:goods[0],details:$('details').value,collections:$('collections').value},was,to);move(was,to)}});
 const now=photoNames(d);if(now.length===listed.length)listed.forEach((was,i)=>{if(!now[i]||now.some(n=>sameName(n,was)))return;move(was,now[i])});
 keepNames(slots);listed=now
});
$('shots').addEventListener('click',e=>{
 const lift=e.target.closest('button')?.dataset.lift;if(lift)return retouch(lift,'lift',e.target.closest('button'));
 const name=e.target.closest('button')?.dataset.shot;if(!name)return;
 const d=fields(),slots=shotSlots(d),mine=slots.find(s=>s.name&&sameName(s.name,name));
 if(!mine){shotFor=name;$('uploadShot').click();return}
 mine.name='';keepNames(slots);markCut([mine.key],false);setField(mine.key,'')
});
$('uploadShot').onchange=async e=>{
 const file=e.target.files[0],at=active,name=shotFor;if(!file)return;
 try{
 const url=await compressPhoto(file,shotSteps,shotMost);await keepPhotos([{shotA:url}]);if(active!==at)return;
 // A place whose product is gone can be used again.
 const d=fields(),slots=shotSlots(d),now=photoNames(d),free=slots.find(s=>s.name&&sameName(s.name,name))||slots.find(s=>!s.name)||slots.find(s=>!now.some(n=>sameName(n,s.name)));
 if(!now.some(n=>sameName(n,name)))return;
 if(!free){$('status').textContent='There is room for eight photos here. Remove one first.';return}
 $(free.key).value=url;free.name=name;keepNames(slots);markCut([free.key],false);setField(free.key,url)
 }catch(err){$('status').textContent=(photoWhy[err.message]?'“'+file.name+'” '+photoWhy[err.message]+'.':'The photo could not be added. Choose a JPG, PNG or WebP photo up to 12 MB.')}finally{e.target.value=''}
};

const loadPicture=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
// The mark with the name beside it, on a clear background.
async function logoCanvas(d){
 const l=look(d),name=d.brand||'Your shop',m=adModel(d,0),[img]=await Promise.all([loadPicture(logoSrc(d,600)),loadFonts(m)]);
 const c=document.createElement('canvas'),x=c.getContext('2d'),font=l.design.weight+' 300px "'+l.design.head+'", sans-serif',text=l.design.caps?name.toUpperCase():name;
 const wide=Math.round(600*img.width/img.height);if(d.logo==='Only'){c.width=wide;c.height=600;x.drawImage(img,0,0,wide,600);return c}
 x.font=font;c.width=Math.ceil(wide+100+x.measureText(text).width);c.height=600;x.font=font;x.fillStyle=l.ink;x.textBaseline='middle';x.drawImage(img,0,0,wide,600);x.fillText(text,wide+60,312);return c
}
async function boardCanvas(d){
 const l=look(d),m=adModel(d,0),images=await readyModel(m),logo=await logoCanvas(d),c=document.createElement('canvas'),x=c.getContext('2d'),part=document.createElement('canvas'),g=40,s=760;
 c.width=g*4+s*3;c.height=g*3+s+420;part.width=part.height=1080;x.fillStyle=l.soft;x.fillRect(0,0,c.width,c.height);
 ['photo','headline','split'].forEach((scene,i)=>{drawStudio(part,m,images,scene);x.drawImage(part,g+i*(s+g),g,s,s)});
 const y=g*2+s,w=s*2+g;x.fillStyle=l.bg;x.fillRect(g,y,w,420);const r=Math.min((w-160)/logo.width,240/logo.height);x.drawImage(logo,g+(w-logo.width*r)/2,y+(420-logo.height*r)/2,logo.width*r,logo.height*r);
 [l.bg,l.ink,l.accent,l.soft,l.pop].forEach((color,i)=>{x.fillStyle=color;x.fillRect(g*3+s*2+i*s/5,y,s/5+1,420)});return c
}
async function brandFiles(d){
 const bytes=async c=>new Uint8Array(await (await png(c)).arrayBuffer());
 const draw=await sceneTools(d),world=[];for(const [id] of scenesFor(d)){const c=document.createElement('canvas');draw(c,id);world.push(['scenes/'+id+'.png',await bytes(c)])}
 return [...world,['logo/logo.png',await bytes(await logoCanvas(d))],...(ownLogo(d)?[]:[['logo/mark.svg',markOf(d,1024)]]),['board.png',await bytes(await boardCanvas(d))],['print.pdf',await printPdf(d,printsFor(d).map(p=>p[0]))],['print-shop.pdf',await printPdf(d,printsFor(d).map(p=>p[0]),true)]]
}
$('stage').addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||tab!=='board')return;
 if(b.dataset.open){const to=b.dataset.open;tab={phone:'web',print:'ads',world:'ads'}[to]||to;mobile=to==='phone';render();$(tab).focus();if(to==='print'||to==='world')$(to+'Box').scrollIntoView();return}
 if(b.dataset.hex){try{await navigator.clipboard.writeText(b.dataset.hex);$('status').textContent=b.dataset.hex+' copied.'}catch{$('status').textContent=b.dataset.hex}return}
 if(b.id==='boardShuffle')return surprise();
 const d=fields(),name=slug(d.brand);
 try{
 if(b.id==='logoSave')download(name+'-logo.png',await png(await logoCanvas(d)),'image/png');
 if(b.id==='boardSave')download(name+'-board.png',await png(await boardCanvas(d)),'image/png')
 }catch{$('status').textContent='That picture could not be made. Try again, or choose another photo.'}
});
