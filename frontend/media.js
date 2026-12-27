const photoList=['Sunrise hike','Studio desk','Meal prep','Forest footbridge','Financial review','Fresh ingredients','Trail map','Notebook and coffee','Packed lunches'];
// The sample photos are the largest file and the first page does not need them, so they arrive on their own.
// Whatever could show one waits for withSamples(). Without them, say offline, the drawings take their place.
let samplePhotos=typeof photos==='undefined'?[]:photos,samplesDone=samplePhotos.length>0,sampleQueue=[];
const withSamples=fn=>{if(samplesDone)fn();else sampleQueue.push(fn)};
if(!samplesDone){
 const file=document.createElement('script'),done=()=>{if(typeof photos!=='undefined')samplePhotos=photos;samplesDone=true;for(const fn of sampleQueue.splice(0))fn()};
 file.onload=file.onerror=done;file.src=document.body.dataset.samples;document.head.append(file)
}
const photoKeys=['picture','pictureB','pictureC'];
// Every field that holds a picture, for storage and cloud copies. The worker keeps the same list in samplePhotos.mjs.
const shotKeys=['shotA','shotB','shotC','shotD','shotE','shotF','shotG','shotH'];
const imageKeys=[...photoKeys,'logoImage',...shotKeys];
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
 $('coverArea').hidden=items.length<2;
 paint($('covers'),items.map((src,i)=>'<button data-index="'+i+'" aria-pressed="'+(src===cur)+'"><img alt="Use photo '+(i+1)+' as cover" src="'+src+'"></button>').join(''));
 $('clearPhoto').hidden=!d.picture;paintRetouch(d)
}
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)chooseMedia(b.dataset.photo)};
$('covers').onclick=e=>{const b=e.target.closest('button');if(b){$('cover').value=b.dataset.index;$('cover').dispatchEvent(new Event('input'))}};
async function compressPhoto(f,steps=[[1440,.84],[1200,.73],[960,.64],[800,.55]],most=360000){
 if(f.size>12000000||!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error();
 const img=await createImageBitmap(f),c=document.createElement('canvas');
 try{
 for(const [dim,q] of steps){
 const scale=Math.min(1,dim/Math.max(img.width,img.height));
 c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);
 let url=c.toDataURL('image/webp',q);
 // Safari cannot make WebP and hands back a huge PNG. JPEG works everywhere, on white because it has no clear areas.
 if(!url.startsWith('data:image/webp')){x.globalCompositeOperation='destination-over';x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height);url=c.toDataURL('image/jpeg',q)}
 if(validPhoto(url)&&url.length<most)return url
 }
 throw Error()
 }finally{img.close()}
}
$('uploadPhoto').onchange=async e=>{
 const files=Array.from(e.target.files),idx=active;if(!files.length)return;
 try{
 if(files.length>3)throw Error();
 const pictures=[];e.target.disabled=true;
 for(const file of files)pictures.push(await compressPhoto(file));
 await keepPhotos([Object.fromEntries(photoKeys.map((k,i)=>[k,pictures[i]]))]);
 if(active!==idx)return;
 photoKeys.forEach((k,i)=>$(k).value=pictures[i]||'');markCut(photoKeys,false);
 $('layout').value='gallery';chooseMedia('custom')
 }catch{$('status').textContent='Select one to three JPG, PNG or WebP photos up to 12 MB each.'}
 finally{e.target.disabled=false;e.target.value=''}
};
$('clearPhoto').onclick=()=>{photoKeys.forEach(k=>$(k).value='');markCut(photoKeys,false);$('layout').value='gallery';chooseMedia('auto')};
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
