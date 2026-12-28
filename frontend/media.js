const photoList=['Sunrise hike','Studio desk','Meal prep','Forest footbridge','Financial review','Fresh ingredients','Trail map','Notebook and coffee','Packed lunches'];
// The sample photos are the largest file and the first page does not need them, so they arrive on their own.
// Whatever could show one waits for withSamples(). Without them, say offline, the drawings take their place.
let samplePhotos=typeof photos==='undefined'?[]:photos,samplesDone=samplePhotos.length>0,sampleQueue=[];
const withSamples=fn=>{if(samplesDone)fn();else sampleQueue.push(fn)};
if(!samplesDone){
 const file=document.createElement('script'),done=()=>{if(typeof photos!=='undefined')samplePhotos=photos;samplesDone=true;for(const fn of sampleQueue.splice(0))fn()};
 file.onload=file.onerror=done;file.src=document.body.dataset.samples;document.head.append(file)
}
// The gallery of a page: up to eight photos, in order, without gaps. `cover` says which one leads.
const photoKeys=['picture','pictureB','pictureC','pictureD','pictureE','pictureF','pictureG','pictureH'];
// Every field that holds a picture, for storage and cloud copies. The worker keeps the same list in samplePhotos.mjs.
const shotKeys=['shotA','shotB','shotC','shotD','shotE','shotF','shotG','shotH'];
const imageKeys=[...photoKeys,'logoImage',...shotKeys];
const shotSteps=[[720,.82],[600,.72],[480,.62],[360,.55]],shotMost=130000;
const validPhoto=v=>typeof v==='string'&&v.length<=650000&&/^data:image\/(webp|jpeg|png);base64,[a-zA-Z0-9+/=]+$/.test(v);
function group(d){
 if(d.media==='custom')return photoKeys.map(k=>d[k]).filter(validPhoto);
 if(d.media==='art')return [];
 const idx=!d.media||d.media==='auto'?[/hiking|trail|camping|summit/i,/bookkeeping|accounting|business|finance|spreadsheets?/i,/meal|food|cook|recipe/i].findIndex(r=>r.test(d.item)):Number(d.media);
 return [0,1,2].includes(idx)?[samplePhotos[idx],samplePhotos[idx+3],samplePhotos[idx+6]].filter(Boolean):[]
}
function frames(d){
 let items=group(d),at=Number(d.cover)||0;
 if(at>0&&at<items.length)items.unshift(...items.splice(at,1));
 return d.layout==='single'?items.slice(0,1):items
}
function photoSource(d){return frames(d)[0]||''}
function visual(d){
 const list=frames(d);
 if(!list.length)return art().replace('<svg ','<svg preserveAspectRatio="xMidYMid slice" ');
 if(list.length===1)return '<img alt="'+esc(photoList[samplePhotos.indexOf(list[0])]||d.item)+'" src="'+list[0]+'">';
 return '<div class="reel" role="radiogroup" aria-label="Product photos">'+list.map((src,i)=>{
 let alt=esc(photoList[samplePhotos.indexOf(src)]||d.item+' '+(i+1));
 return '<input aria-label="'+alt+'" name="photo" type="radio" id="slide'+i+'" '+(i?'':'checked')+'><img class="shot" src="'+src+'" alt="'+alt+'"><label for="slide'+i+'" style="background-image:url('+src+')"></label>'
 }).join('')+'</div>'
}
function chooseMedia(value){
 $('media').value=value;$('cover').value='0';
 $('media').dispatchEvent(new Event('input'))
}
function showMedia(d){
 const items=group(d),cur=photoSource(d);
 paint($('tiles'),samplePhotos.slice(0,3).map((src,i)=>'<button title="'+photoList[i]+'" aria-pressed="'+(d.media!=='custom'&&items.includes(src))+'" data-photo="'+i+'"><img src="'+src+'" alt="'+photoList[i]+'"></button>').join('')+'<button data-photo="art" aria-pressed="'+!cur+'">Drawing</button>'+(d.picture?'<button data-photo="custom" aria-pressed="'+(d.media==='custom')+'">Mine</button>':''));
 const mine=d.media==='custom',own=galleryOf(d);$('coverArea').hidden=items.length<(mine?1:2);$('layoutBox').hidden=items.length<2;
 paint($('covers'),mine?photoBoard(items,cur):items.map((src,i)=>'<button data-index="'+i+'" aria-pressed="'+(src===cur)+'"><img alt="Use photo '+(i+1)+' as cover" src="'+src+'"></button>').join(''));
 $('photoRoom').textContent=roomText(own.filter(u=>!sampleNameOf(u)).length);$('uploadPhoto').disabled=$('uploadPhoto').busy||own.filter(u=>!sampleNameOf(u)).length>=photoKeys.length;
 $('clearPhoto').hidden=!own.length;paintRetouch(d)
}
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)chooseMedia(b.dataset.photo)};
$('covers').onclick=e=>{const b=e.target.closest('button[data-index]');if(b){$('cover').value=b.dataset.index;$('cover').dispatchEvent(new Event('input'))}};
// Why a file cannot be used, in words that follow its name.
const photoTypes=['image/jpeg','image/png','image/webp'],photoWhy={type:'is not a JPG, PNG or WebP photo',size:'is larger than 12 MB',open:'could not be opened, so it may be damaged',fit:'could not be made small enough',same:'is already here',room:'did not fit, because there is room for eight'};
const photoFault=f=>!photoTypes.includes(f.type)?'type':f.size>12000000?'size':'';
async function compressPhoto(f,steps=[[1440,.84],[1200,.73],[960,.64],[800,.55]],most=360000){
 const bad=photoFault(f);if(bad)throw Error(bad);
 const img=await createImageBitmap(f).catch(()=>{throw Error('open')}),c=document.createElement('canvas');
 try{
 for(const [dim,q] of steps){
 const scale=Math.min(1,dim/Math.max(img.width,img.height));
 c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
 let url=c.toDataURL('image/webp',q);
 // Safari cannot make WebP and hands back a huge PNG. JPEG works everywhere, on white because it has no clear areas.
 if(!url.startsWith('data:image/webp')){x.globalCompositeOperation='destination-over';x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);url=c.toDataURL('image/jpeg',q)}
 if(validPhoto(url)&&url.length<most)return url
 }
 throw Error('fit')
 }finally{img.close()}
}
// Photos after the third are kept a little smaller, so that a full gallery still fits in storage, a backup and an exported page.
const laterSteps=[[1280,.8],[1080,.72],[900,.62],[720,.55]],laterMost=240000,photoFrom=new Map(),photoId=f=>[f.name,f.size,f.lastModified].join('|');
const galleryOf=d=>photoKeys.map(k=>d[k]).filter(validPhoto);
const coverOf=d=>{const list=galleryOf(d);return list[d.media==='custom'?+d.cover||0:0]||list[0]||''};
// The fields that hold a gallery. What was lifted off its background stays marked when the order changes.
function galleryFields(d,list,cover=coverOf(d)){
 const cut=new Set([...cutKeys(d)].map(k=>d[k]));
 return {media:list.length?'custom':'auto',cover:String(Math.max(0,list.indexOf(cover))),...Object.fromEntries(photoKeys.map((k,i)=>[k,list[i]||''])),cutouts:[...[...cutKeys(d)].filter(k=>!photoKeys.includes(k)),...photoKeys.filter((k,i)=>list[i]&&cut.has(list[i]))].join()}
}
// Takes every photo that can be used and names each file that was left out. It never touches the photos already there.
async function takePhotos(files,have=[]){
 const added=[],refused=[];
 for(const f of files)try{
 const at=have.length+added.length,bad=photoFault(f)||([...have,...added].some(u=>photoFrom.get(u)===photoId(f))?'same':at>=photoKeys.length?'room':'');if(bad)throw Error(bad);
 const url=await (at<3?compressPhoto(f):compressPhoto(f,laterSteps,laterMost));if(have.includes(url)||added.includes(url))throw Error('same');
 photoFrom.set(url,photoId(f));added.push(url)
 }catch(e){refused.push({name:String(f.name||'This file').slice(0,60),why:photoWhy[e.message]||photoWhy.open})}
 return {added,refused}
}
const photoCount=n=>n+(n===1?' photo':' photos');
const roomText=n=>(n>=photoKeys.length?'All eight places are used. Remove or replace a photo to use another.':n?photoCount(n)+' added. Room for '+(photoKeys.length-n)+' more.':'Up to eight photos.')+' JPG, PNG or WebP, up to 12 MB each.';
// What was not added, by name. Empty when everything was.
const refusedText=({added,refused})=>!refused.length?'':(added.length?photoCount(added.length)+' added, ':'')+(added.length?photoCount(refused.length)+' not. ':'Not added. ')+refused.slice(0,5).map(r=>'“'+r.name+'” '+r.why+'.').join(' ')+(refused.length>5?' And '+(refused.length-5)+' more.':'');
// The same thumbnails and buttons wherever there is a gallery: choose the cover, move, replace, remove.
const photoPaths={back:'M15 5l-7 7 7 7',on:'M9 5l7 7-7 7',swap:'M4 9h14l-4-4M20 15H6l4 4',remove:'M6 6l12 12M18 6L6 18'};
function photoBoard(list,cover){
 const act=(what,i,label,off)=>'<button type=button data-photodo='+what+' data-at='+i+' data-key="g'+what+i+'" aria-label="'+label+'" title="'+label+'"'+(off?' disabled':'')+'><svg class=ic viewBox="0 0 24 24" aria-hidden=true><path d="'+photoPaths[what]+'"/></svg></button>';
 return '<ul class=photoBoard>'+list.map((src,i)=>{const n=i+1,lead=src===cover;return '<li'+(lead?' class=lead':'')+'><button type=button class=photoPick data-photodo=cover data-at='+i+' data-key="gcover'+i+'" aria-pressed='+lead+' aria-label="'+(lead?'Photo '+n+' is the cover':'Use photo '+n+' as cover')+'"><img alt="" src="'+src+'">'+(lead?'<em>Cover</em>':'')+'</button><span class=photoDoes>'+act('back',i,'Move photo '+n+' earlier',!i)+act('on',i,'Move photo '+n+' later',n===list.length)+act('swap',i,'Replace photo '+n)+act('remove',i,'Remove photo '+n)+'</span></li>'}).join('')+'</ul>'
}
let photoPicker=null;
const askPhoto=()=>new Promise(done=>{photoPicker=document.createElement('input');photoPicker.type='file';photoPicker.accept=photoTypes.join();photoPicker.onchange=()=>done(photoPicker.files[0]);photoPicker.click()});
// Runs one of those buttons. `read` gives {list,cover}, `write` stores them, `tell` says what happened.
async function photoAction(b,home,read,write,tell){
 const what=b.dataset.photodo,i=+b.dataset.at,{list,cover}=read(),src=list[i],next=[...list];let lead=cover,to=i,text='',bad='';if(!src)return;
 if(what==='cover'){lead=src;text='Photo '+(i+1)+' is the cover now.'}
 else if(what==='remove'){next.splice(i,1);if(src===cover)lead=next[0]||'';to=Math.min(i,next.length-1);text='Photo '+(i+1)+' removed.'}
 else if(what==='swap'){
 const file=await askPhoto();if(!file)return;tell('Preparing your photo…','');
 const got=await takePhotos([file],list.filter(u=>u!==src));if(!got.added.length)return tell('',refusedText(got)+' Your photos are unchanged.');
 await keepPhotos([{picture:got.added[0]}]);
 const now=read(),at=now.list.indexOf(src);if(at<0)return tell('','Your photos changed meanwhile, so nothing was replaced.');
 next.splice(0,next.length,...now.list);next[at]=got.added[0];lead=now.cover===src?got.added[0]:now.cover;text='Photo '+(at+1)+' replaced.'
 }else{to=i+(what==='on'?1:-1);if(to<0||to>=next.length)return;next.splice(to,0,...next.splice(i,1));text='Photo '+(i+1)+' moved to place '+(to+1)+'.'}
 write(next,lead);tell(text,bad);const back=k=>home.querySelector('[data-key="g'+k+to+'"]');[back(what),back('cover')].find(x=>x&&!x.disabled)?.focus({preventScroll:true})
}
const writeGallery=(list,cover)=>putFields(galleryFields(fields(),list,cover));
const readGallery=()=>{const d=fields();return {list:galleryOf(d),cover:coverOf(d)}};
// Adds to the open page. Sample photos make room for the seller's own, and that is said. Nothing else is ever replaced.
async function addGallery(files,tell){
 const at=active,own=()=>galleryOf(fields()).filter(u=>!sampleNameOf(u)),got=await takePhotos(files,own());
 if(got.added.length)await keepPhotos(got.added.map(picture=>({picture})));
 if(active!==at)return;
 if(got.added.length){const d=fields(),mine=own(),lent=galleryOf(d).length>mine.length,cover=mine.includes(coverOf(d))?coverOf(d):mine[0]||got.added[0];$('layout').value='gallery';putFields(galleryFields(d,[...mine,...got.added].slice(0,photoKeys.length),cover));tell(photoCount(got.added.length)+' added.'+(lent?' The sample photos made room for your own.':''),refusedText(got))}
 else tell('',refusedText(got))
}
const tellPhotos=(text,bad)=>{$('photoError').textContent=bad;if(text)$('status').textContent=text};
$('uploadPhoto').onchange=async e=>{
 const el=e.target,files=Array.from(el.files);el.value='';if(!files.length)return;
 el.busy=el.disabled=true;tellPhotos('Preparing '+photoCount(files.length)+'…','');
 try{await addGallery(files,tellPhotos)}finally{el.busy=false;el.disabled=readGallery().list.filter(u=>!sampleNameOf(u)).length>=photoKeys.length}
};
$('covers').addEventListener('click',e=>{const b=e.target.closest('[data-photodo]');if(b)photoAction(b,$('covers'),readGallery,writeGallery,tellPhotos)});
$('clearPhoto').onclick=()=>{const n=galleryOf(fields()).length;$('layout').value='gallery';writeGallery([],'');tellPhotos(photoCount(n)+' removed. Undo brings them back.','')};
// The photo of a product: its own, or for the main product the cover of the gallery, which is what the page shows there.
const mainPicture=d=>d.media==='custom'?photoSource(d):'';
const pictureOf=(d,p)=>p.photo||(sameName(p.name,d.item)?mainPicture(d):'');
const formats=[['Square',1080,1080],['Portrait',1080,1350],['Story',1080,1920],['Landscape',1920,1080]];
let formatIndex=0;
function poster(d,index=formatIndex){
 const [,w,h]=formats[index],wide=w>h,iw=wide?w/2:w,ih=wide?h:h/2,tw=wide?w/2:w,th=wide?h:h/2;
 const src=photoSource(d),size='width="'+iw+'" height="'+ih+'" preserveAspectRatio="xMidYMid slice"';
 const graphic=src?'<image '+size+' href="'+src+'"/>':art().replace('<svg ','<svg '+size+' ');
 const colors=brandColors(d);
 const line=(s,y,sz,bold=false)=>'<text x="0" y="'+y+'" font-size="'+Math.min(sz,tw*.84/Math.max(1,s.length)*1.18)+'" font-weight="'+(bold?'bold':'normal')+'">'+esc(s)+'</text>';
 const rows=(d.headline||d.item).match(/.{1,23}(?:\s|$)|.{1,23}/g)||[],step=Math.min(th*.16,th*.49/Math.max(1,rows.length));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="'+colors[0]+'"/>'+graphic+'<g transform="translate('+((wide?iw:0)+tw*.08)+' '+(wide?0:ih)+')" font-family="Arial" fill="'+colors[1]+'">'+line(d.brand,th*.155,40)+rows.map((s,i)=>line(s,th*.49+(i-(rows.length-1)/2)*step,step*.9,true)).join('')+line(cost(d),th*.855,52,true)+'</g></svg>'
}
function adEditor(d){
 const [name,w,h]=formats[formatIndex];
 return '<div class=card><div class=row><h3>Social graphic</h3><button id=graphic>Save PNG</button></div><select id=dimensions aria-label="Ad size">'+formats.map(([label,x,y],i)=>'<option value="'+i+'" '+(i===formatIndex?'selected':'')+'>'+label+' · '+x+' × '+y+'</option>').join('')+'</select>'+poster(d).replace('width="'+w+'" height="'+h+'"','style="height:auto"')+'</div>'
}
function classicPng(d,index){
 return new Promise((resolve,reject)=>{
 const [,w,h]=formats[index],img=new Image(),c=document.createElement('canvas');c.width=w;c.height=h;
 img.onload=()=>{c.getContext('2d').drawImage(img,0,0);c.toBlob(b=>b?resolve(b):reject(Error('No image')),'image/png')};img.onerror=reject;
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(poster(d,index))
 })
}
function saveAd(d){
 const name=formats[formatIndex][0];
 classicPng(d,formatIndex).then(b=>download('social-'+name+'.png',b,'image/png'),()=>download('social-'+name+'.svg',poster(d),'image/svg+xml'))
}
