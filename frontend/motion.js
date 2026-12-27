const styleDefaults={palette:'Theme',paper:'#f7f4ff',typeInk:'#291c55',placement:'Photo right',lettering:'Editorial',headline:'',callout:'',question:'',answer:'',seconds:'9',transition:'Dissolve'};
function contrast(a,b){
 const light=s=>s.slice(1).match(/../g).reduce((total,hex,i)=>{
 const v=parseInt(hex,16)/255;
 return total+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 },.05);
 const r=light(a)/light(b);return Math.max(r,1/r)
}
function brandColors(d){
 const base={'Alpine sunset':['#fff8e9','#113d36'],'Indigo orbit':['#f3f1ff','#27205d'],'Citrus studio':['#fff8df','#782919']}[d.theme]||['#fff8e9','#113d36'];
 const colors={Midnight:['#11182a','#cbf6dd'],Ocean:['#e1f5ff','#143a70'],Cherry:['#fff0ec','#8f163c'],Custom:[d.paper,d.typeInk]}[d.palette]||base;
 if(!colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)))return base;
 if(contrast(...colors)>=4.5)return colors;
 return [colors[0],contrast(colors[0],'#ffffff')>=4.5?'#ffffff':'#000000']
}
function layoutCss(d){
 const left=d.placement==='Photo left',frame=d.placement==='Framed';
 return (left?'@media(min-width:561px){main figure{grid-row:1;grid-column:1}main>div{grid-column:2}}':'')+
 (frame?'main{padding:4%}main figure{border-radius:24px}main>div{text-align:center}.buy{border-radius:9px}':'')+
 (d.lettering==='Modern'?'h1,header{font-family:Arial,sans-serif;font-weight:700}':'')+
 'details{margin:0 6% 24px;padding:16px 0;border-top:1px solid currentColor}summary{cursor:pointer;font-weight:bold}'
}
function faq(d){
 return d.question&&d.answer?'<details><summary>'+esc(d.question)+'</summary><p>'+esc(d.answer)+'</p></details>':''
}
function stylePanel(d){
 const colors=brandColors(d);
 $('swatch').style.backgroundColor=colors[0];$('swatch').style.color=colors[1];
 $('swatch').textContent=d.palette==='Custom'&&colors[1]!==d.typeInk?'Text adjusted for contrast':(d.brand||'Brand preview');
}
function campaign(d){
 const [name,w,h]=formats[formatIndex],list=frames(d);
 const title=d.headline||d.item||'Your offer';
 return {name,w,h,colors:brandColors(d),brand:d.brand||'Your brand',font:d.lettering==='Modern'?'Arial':'Georgia',duration:Number(d.seconds)||9,transition:d.transition,
 images:list.length?list:['data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art().replace('<svg ','<svg width="1280" height="1000" '))],
 slides:[[d.who?'For '+d.who:'Introducing',title,d.item!==title?d.item:cost(d)],['What’s included',d.features||d.item||title,d.brand],['Your offer',d.item||title,cost(d)+(link(d)?'   /   '+(d.callout||(d.pay?'Order now':'Get in touch')):'')]]}
}
function drawPromo(canvas,model,images,time){
 const c=canvas.getContext('2d'),{w,h,colors,slides,transition}=model;
 const wide=w>h,iw=wide?w/2:w,ih=wide?h:h/2,ox=wide?iw:0,oy=wide?0:ih;
 const t=Math.min(2.999999,Math.max(0,3*time/model.duration)),index=Math.floor(t),part=t-index;
 c.fillStyle=colors[0];c.fillRect(0,0,w,h);
 const ease=x=>x*x*(3-2*x);
 const amount=index?ease(Math.min(1,part*5)):1;
 const image=(i,phase)=>{
 const img=images[i%images.length],zoom=transition==='Cut'?1:1+.075*phase;
 const scale=zoom*Math.max(iw/img.naturalWidth,ih/img.naturalHeight);
 const x=img.naturalWidth*scale,y=img.naturalHeight*scale;
 c.drawImage(img,(iw-x)/2,(ih-y)/2,x,y)
 };
 c.save();c.beginPath();c.rect(0,0,iw,ih);c.clip();
 if(amount<1&&transition!=='Cut'){
 image(index-1,1);
 if(transition==='Wipe'){c.beginPath();c.rect(0,0,iw*amount,ih);c.clip()}else c.globalAlpha=amount
 }
 image(index,part);c.restore();
 c.save();c.translate(ox+iw*.075,oy);c.fillStyle=colors[1];
 const max=iw*.85;
 function block(text,y,size,area,family,weight){
 let lines=[];
 do{
 c.font=weight+' '+size+'px '+family;lines=[];let row='';
 for(const word of text.trim().split(/\s+/)){
 if(row&&c.measureText(row+' '+word).width>max){lines.push(row);row=''}
 for(const letter of word){if(c.measureText(row+letter).width>max){lines.push(row);row=''}row+=letter}
 row+=' '
 }
 if(row.trim())lines.push(row.trim());
 if(lines.length*size*1.12<=area||size<=13)break;
 size=Math.max(13,Math.floor(size*.9))
 }while(true);
 c.textBaseline='middle';lines.forEach((line,j)=>c.fillText(line,0,y+(j-(lines.length-1)/2)*size*1.12,max))
 }
 block(model.brand,ih*.105,Math.min(44,ih*.06),ih*.13,'Arial','bold');
 c.fillRect(0,ih*.195,max,2);
 const [tag,title,tail]=slides[index];
 const reveal=transition==='Cut'?1:ease(Math.min(1,part*6));
 c.save();c.translate(0,(1-reveal)*ih*.055);c.globalAlpha=.35+.65*reveal;
 block(tag.toUpperCase(),ih*.285,32,ih*.125,'Arial','bold');
 block(title,ih*.547,Math.min(104,ih*.16),ih*.375,model.font,'bold');
 block(tail,ih*.837,Math.min(50,ih*.078),ih*.145,'Arial','normal');
 c.restore();
 c.globalAlpha=.18;c.fillRect(0,ih*.94,max,6);c.globalAlpha=1;c.fillRect(0,ih*.94,max*t/3,6);c.restore()
}
function loadFrames(model){
 return Promise.all(model.images.map(url=>new Promise((resolve,reject)=>{
 const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not load an image.'));img.src=url
 })))
}
function animatedPage(model){
 const encoded=JSON.stringify(model).replaceAll('<','\\u003c');
 return '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>'+esc(model.brand)+'</title><style>body{margin:0;background:#151522;height:100dvh;display:grid;place-content:center;justify-items:center;gap:12px}canvas{max-height:88dvh;max-width:100vw}button{border:0;padding:10px 24px;border-radius:22px;font-size:16px}</style><canvas width="'+model.w+'" height="'+model.h+'" aria-label="'+esc(model.slides[0][1])+'"></canvas><button>Play</button><script>'+drawPromo.toString()+';'+loadFrames.toString()+';const m='+encoded+',c=document.querySelector("canvas"),b=document.querySelector("button");loadFrames(m).then(images=>{let running=false,base=0,start=0,id;function tick(now){base=((now-start)/1000)%m.duration;drawPromo(c,m,images,base);id=requestAnimationFrame(tick)}b.onclick=()=>{running=!running;b.textContent=running?"Pause":"Play";if(running){start=performance.now()-base*1000;tick(performance.now())}else cancelAnimationFrame(id)};drawPromo(c,m,images,m.duration/9);if(!matchMedia("(prefers-reduced-motion: reduce)").matches)b.click()})</script></html>'
}
// H.264 MP4 first, since phones and social apps take it. A bare 'video/mp4' may hold a codec they reject, so it comes last.
// A type that fails its playback check is dropped, so the next try uses another.
let videoTypes=['video/mp4;codecs=avc1.640028','video/mp4;codecs=avc1.42E028','video/webm;codecs=vp8','video/webm','video/mp4'];
let soundTypes=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E028,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm','video/mp4'];
const videoType=sound=>typeof MediaRecorder==='function'?(sound?soundTypes:videoTypes).find(m=>MediaRecorder.isTypeSupported(m)):undefined;
let disposeMotion=()=>{};
function motionPanel(d){
 const modern=studio(d),model=modern?reelModel(adAbout(d)):campaign(d),draw=modern?drawMovie:drawPromo,stage=$('stage'),still=modern?model.still||1.6:model.duration/9;
 const names=modern?model.scenes.map((s,i)=>sceneName(model,s,i)):['Intro','Details','Offer'];
 const size=formats[formatIndex][0].toLowerCase();stage.painted='';
 stage.className='motionView';
 stage.innerHTML=(modern?'<div class=reels role=group aria-label="Kind of video"></div>':'')+'<div class="movie going"><canvas id=screen width="'+model.w+'" height="'+model.h+'" role=img aria-label="Promo preview"></canvas><i aria-hidden=true><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg></i></div><div class="movieTools">'+(modern?adPicker(d):'')+'<label>Size<select id=movieSize>'+formats.map(([name,w,h],i)=>'<option value="'+i+'" '+(i===formatIndex?'selected':'')+'>'+name+' · '+w+' × '+h+'</option>').join('')+'</select></label><div class=row><button id=playMovie>Play</button><span id=elapsed></span></div><input aria-label="Preview position" type=range min=0 step=.01 max="'+model.duration+'" id=scrub><div class=sceneButtons>'+names.map(n=>'<button type=button>'+esc(n)+'</button>').join('')+'</div><button class=primary id=recordMovie>Save video</button><button id=htmlMovie>Save animated HTML</button><small id=movieStatus role=status>Loading preview…</small></div>';
 const canvas=$('screen'),movie=stage.querySelector('.movie'),play=$('playMovie'),record=$('recordMovie'),status=$('movieStatus'),slider=$('scrub');
 if(modern)paintReels(adAbout(d),stage.firstChild);$('opening').parentNode.hidden=modern&&model.scenes[0].match(/reveal|pick|shot|step|drop/);
 let stopped=false,raf=0,rec,stream,time=still,playing=false,images;
 function halt(){playing=false;sound?.stop();cancelAnimationFrame(raf);play.textContent='Play';movie.classList.remove('going')}
 function endStream(){stream?.getTracks().forEach(t=>t.stop())}
 disposeMotion=()=>{stopped=true;halt();if(rec?.state==='recording')rec.stop();endStream();sound?.close()};
 $('movieSize').onchange=e=>{formatIndex=Number(e.target.value);render()};
 $('htmlMovie').onclick=()=>download('promo-'+size+'.html',modern?studioMovie(model,d):animatedPage(model),'text/html');
 const sound=model.music&&typeof AudioContext==='function'?soundPlayer(model.name,model.duration):null;
 let mime=canvas.captureStream&&videoType(sound);
 const controls=[play,slider,$('movieSize'),...stage.querySelectorAll('.sceneButtons button')];
 function locked(v){for(const control of controls)control.disabled=v}
 record.disabled=true;locked(true);
 function frame(t){time=t;slider.value=t;$('elapsed').textContent=t.toFixed(1)+' / '+model.duration+' s';draw(canvas,model,images,t)}
 function start(recording){
 // A recording has its music running already, so only a preview starts over.
 if(!recording){halt();sound?.start(time)}
 playing=true;play.textContent='Pause';movie.classList.add('going');
 const offset=performance.now()-time*1000;
 function loop(now){
 if(stopped)return;
 const t=Math.min(model.duration,(now-offset)/1000);frame(t);
 if(t>=model.duration){halt();if(recording&&rec.state==='recording')rec.stop();return}
 raf=requestAnimationFrame(loop)
 }
 raf=requestAnimationFrame(loop)
 }
 (modern?readyModel(model):loadFrames(model)).then(imgs=>{
 if(stopped)return;images=imgs;frame(time);locked(false);movie.classList.remove('going');movie.onclick=()=>play.click();record.disabled=!mime;
 status.textContent=mime?'Saves as '+(mime.includes('mp4')?'MP4':'WebM')+', '+(sound?'with music':'with no sound')+'. Keep this tab open while it records.':'Recording unavailable in this browser. Use animated HTML.';
 play.onclick=()=>{if(playing)return halt();if(time>=model.duration||time===still)frame(0);start(false)};
 slider.oninput=()=>{halt();movie.classList.add('going');frame(+slider.value)};
 stage.querySelectorAll('.sceneButtons button').forEach((b,i)=>b.onclick=()=>{halt();movie.classList.add('going');frame((i+.5)*model.duration/names.length)});
 record.onclick=async()=>{
 if(rec?.state==='recording'){halt();rec.onstop=null;rec.stop();finish('Recording cancelled.');return}
 function finish(msg){endStream();locked(false);status.textContent=msg;record.textContent='Save video'}
 // Sound takes a moment to wake up. Waiting for it keeps the music in step with the picture.
 let heard=false;if(sound){halt();record.disabled=true;locked(true);status.textContent='Starting the music…';heard=await sound.ready();if(stopped)return;mime=videoType(heard);record.disabled=false;locked(false)}
 try{
 halt();frame(0);stream=canvas.captureStream(24);const track=heard&&sound.start(0,true);if(track)stream.addTrack(track);
 const pieces=[];rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5500000});
 rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
 const drop=()=>{videoTypes=videoTypes.filter(m=>m!==mime);soundTypes=soundTypes.filter(m=>m!==mime);mime=videoType(sound);return mime?'This video format did not work here. Press Save video to try another.':'Recording does not work in this browser. Save the animated HTML instead.'};
 rec.onerror=()=>{halt();rec.onstop=null;finish(drop());record.disabled=!mime};
 rec.onstop=()=>{
 if(stopped)return;
 const blob=new Blob(pieces,{type:mime.split(';')[0]});
 if(!blob.size){finish(drop());record.disabled=!mime;return}
 const video=document.createElement('video'),url=URL.createObjectURL(blob);
 record.disabled=true;
 const done=ok=>{URL.revokeObjectURL(url);record.disabled=false;if(stopped)return;
 if(ok)download('promo-'+size+(mime.includes('mp4')?'.mp4':'.webm'),blob,blob.type);
 finish(ok?sound&&!heard?'Saved without music, because sound could not start on this device.':'Video verified and download started.':drop());record.disabled=!mime};
 video.onloadeddata=()=>done(video.videoWidth===model.w&&video.videoHeight===model.h);video.onerror=()=>done(false);video.muted=true;video.preload='auto';video.src=url
 };
 rec.start();locked(true);status.textContent='Recording… Keep this tab open and avoid editing.';record.textContent='Cancel recording';start(true)
 }catch{finish('Recording unavailable. Use animated HTML.')}
 }
 }).catch(()=>{status.textContent='Could not load media. Select another cover.'})
}
