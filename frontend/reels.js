// Kinds of short video, made with the same painter as the ads, and the recorder that saves one without the Promo tab.
// Every kind uses only what the seller typed. One that has nothing to show is not offered.
const reels=[['Tour','The full promo'],['Reveal','Product reveal'],['Choices','One by one'],['Photos','Photo story'],['Steps','How to order'],['Sale','Sale price']];
const reelSteps=d=>link(d).startsWith('mailto:')?(isService(d)?bookSteps:steps).map(([x,path])=>[tell(d,x),path]):[];
const reelsFor=d=>reels.filter(([id])=>id==='Choices'?offers(d).length||adChoices(d).length>1:id==='Photos'?frames(d).length>1:id==='Steps'?reelSteps(d).length:id!=='Sale'||onSale(d)).map(([id,label])=>[id,id==='Steps'?howTitle(d):id==='Reveal'&&serviceLevel(d)>0?'Offer reveal':label]);
// A drawn product without its scene, so it can move by itself.
function loneProduct(d){
 const c=look(d),dark=contrast(c.bg,'#000000')<4;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900" viewBox="190 190 620 620">'+objectArt(d,dark?{...c,ink:mix(c.accent,c.bg,.5),bg:c.ink}:c)+'</svg>')
}
function withHero(d,m){
 if(!m.drawn)return {...m,hero:m.cuts?.includes(0)?0:-1};
 // The logo stays the last picture.
 const at=m.images.length-(m.logo?1:0);return {...m,hero:at,images:[...m.images.slice(0,at),loneProduct(d),...m.images.slice(at)]}
}
function reelModel(d,index=formatIndex,kind=d.reel){
 const m=adModel(d,index);if(!reelsFor(d).some(([id])=>id===kind))kind='Tour';
 if(kind==='Reveal')return {...withHero(d,m),scenes:['reveal','offer'],still:2.7};
 // Every choice gets its moment, so a long list makes a longer video.
 if(kind==='Choices'){const n=Math.min(m.tiles.length,9);return {...m,tiles:m.tiles.slice(0,n),scenes:[...m.tiles.slice(0,n).map((_,i)=>'pick'+i),'offer'],duration:Math.max(m.duration,(n+1)*1.5),still:1.2}}
 // Up to five photos. The headline first, then what is included, and a photo with nothing left to say stays clear.
 if(kind==='Photos'){const n=Math.min(frames(d).length,5),said=[m.title,...listOf(d.features),...pairs(d.benefits).map(b=>b[0])].filter((x,i,all)=>x&&x.length<70&&all.indexOf(x)===i);return {...m,story:Array.from({length:n},(_,i)=>said[i]||''),scenes:[...Array.from({length:n},(_,i)=>'shot'+i),'offer'],duration:Math.max(m.duration,(n+1)*1.8),still:1.6}}
 if(kind==='Steps')return {...m,steps:reelSteps(d),scenes:['step0','step1','step2','offer'],still:1.4};
 if(kind==='Sale')return {...m,scenes:['drop','offer'],still:2.6};
 return m
}
const sceneName=(m,s,i)=>s.startsWith('pick')?m.tiles[+s.slice(4)].name:s.startsWith('shot')?'Photo '+(+s.slice(4)+1):s.startsWith('step')?'Step '+(+s.slice(4)+1):{list:'Details',range:'Products',quote:'Words',reveal:'Reveal',drop:'Price',offer:'Offer'}[s]||(i?'Offer':'Intro');
// The strip of kinds above the promo, each with a picture of its own.
function paintReels(d,box){
 const list=reelsFor(d),now=list.some(([id])=>id===d.reel)?d.reel:'Tour',alive=()=>box.isConnected;
 box.innerHTML=list.map(([id,label])=>'<button type=button data-reel='+id+' data-key=reel'+id+' aria-pressed='+(id===now)+'><canvas width=360 height=360></canvas>'+label+'</button>').join('');
 for(const c of box.querySelectorAll('canvas')){const m={...reelModel(d,0,c.parentNode.dataset.reel),w:360,h:360};readyModel(m).then(images=>{if(alive())drawMovie(c,m,images,m.still||1.6)}).catch(()=>{})}
}
$('stage').addEventListener('click',e=>{const id=e.target.closest('button')?.dataset.reel;if(id&&tab==='motion')setField('reel',id)});

// Recording runs in real time, in a small window that shows it. A format that does not play back is dropped and the next one tried.
let filmStop=null;
// The player stops reading before its address goes, or the browser reports a file it cannot find.
const letGo=(v,url)=>{v.onloadeddata=v.onerror=null;v.removeAttribute('src');v.load();URL.revokeObjectURL(url)};
const videoPlays=(blob,m)=>new Promise(done=>{const v=document.createElement('video'),url=URL.createObjectURL(blob),end=ok=>{clearTimeout(late);letGo(v,url);done(ok)},late=setTimeout(()=>end(false),8000);v.onloadeddata=()=>end(v.videoWidth===m.w&&v.videoHeight===m.h);v.onerror=()=>end(false);v.muted=true;v.preload='auto';v.src=url});
async function film(m,label,state){
 const canvas=$('filmScreen'),images=await readyModel(m);canvas.width=m.w;canvas.height=m.h;$('filmLabel').textContent=label;$('filming').hidden=false;
 const sound=m.music&&typeof AudioContext==='function'?soundPlayer(m.name,m.duration):null;
 try{
 const heard=sound?await sound.ready():false;
 for(;;){
 if(state.stopped)return null;
 const mime=canvas.captureStream&&videoType(heard);if(!mime)throw Error('none');
 drawMovie(canvas,m,images,0);const stream=canvas.captureStream(24),track=heard&&sound.start(0,true);if(track)stream.addTrack(track);
 const blob=await new Promise(done=>{
 const pieces=[],rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5500000}),from=performance.now();let raf=0;
 const finish=v=>{cancelAnimationFrame(raf);filmStop=null;sound?.stop();stream.getTracks().forEach(t=>t.stop());done(v)};
 rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};rec.onerror=()=>{rec.onstop=null;finish(new Blob([]))};rec.onstop=()=>finish(state.stopped?null:new Blob(pieces,{type:mime.split(';')[0]}));
 filmStop=()=>{state.stopped=true;if(rec.state==='recording')rec.stop()};
 rec.start();(function loop(){const t=(performance.now()-from)/1000;drawMovie(canvas,m,images,Math.min(m.duration,t));if(t<m.duration)raf=requestAnimationFrame(loop);else if(rec.state==='recording')rec.stop()})()
 });
 if(!blob)return null;
 if(blob.size&&await videoPlays(blob,m))return {blob,end:mime.includes('mp4')?'.mp4':'.webm',silent:Boolean(sound)&&!heard};
 videoTypes=videoTypes.filter(x=>x!==mime);soundTypes=soundTypes.filter(x=>x!==mime)
 }
 }finally{sound?.close();$('filming').hidden=true}
}
$('filmCancel').onclick=()=>filmStop?.();
const canFilm=()=>typeof MediaRecorder==='function'&&Boolean(document.createElement('canvas').captureStream)&&Boolean(videoType(false));

// A six second video for each day of the launch week: that day's picture in motion, then how to order.
function weekReel(d,p,size=2){
 const m={...weekModel(d,p,size),duration:6},n=m.tiles?.length;
 if(p.scene==='split'&&!p.over)return {...withHero(d,m),scenes:['reveal','offer']};
 if(p.scene==='range'&&n>1&&n<4)return {...m,scenes:[...m.tiles.map((_,i)=>'pick'+i),'offer']};
 return {...m,scenes:[p.scene,'offer']}
}
let weekPlaying=()=>{};
// Plays in the picture's own place, then the picture comes back.
async function playDay(i){
 weekPlaying();let raf=0,stopped=false;const d=fields(),p=weekPlan(d)[i],canvas=$('weekDays').querySelectorAll('canvas')[i],box=canvas.parentNode,m=weekReel(d,p,0),still=weekModel(d,p,0),key=weekKey;
 weekPlaying=()=>{stopped=true;cancelAnimationFrame(raf);box.classList.remove('going');weekPlaying=()=>{};if(canvas.isConnected&&key===weekKey)readyModel(still).then(images=>{if(key===weekKey&&!box.classList.contains('going'))drawStudio(canvas,still,images,p.scene)})};
 box.classList.add('going');
 try{const images=await readyModel(m),from=performance.now();if(!stopped)(function loop(){const t=(performance.now()-from)/1000;if(stopped)return;if(t>=m.duration||tab!=='plan'||!canvas.isConnected||key!==weekKey)return weekPlaying();drawMovie(canvas,m,images,t);raf=requestAnimationFrame(loop)})()}catch{weekPlaying()}
}
async function saveWeekVideos(days){
 const d=fields(),plan=weekPlan(d),state={stopped:false},files=[],buttons=[$('weekFilm'),...$('weekDays').querySelectorAll('[data-filmday]')];weekPlaying();for(const b of buttons)b.disabled=true;let silent=false;
 try{
 for(const [k,i] of days.entries()){
 const p=plan[i],name='day-'+(i+1)+'-'+slug(p.name),got=await film(weekReel(d,p),days.length>1?'Recording video '+(k+1)+' of '+days.length:'Recording day '+(i+1),state);
 if(!got){$('status').textContent='Recording cancelled.';return}
 silent||=got.silent;if(days.length===1)download(name+got.end,got.blob,got.blob.type);else files.push([name+got.end,new Uint8Array(await got.blob.arrayBuffer())],[name+'.txt',p.text])
 }
 if(files.length)download(slug(d.brand)+'-week-videos.zip',zip(files),'application/zip');
 $('status').textContent=(days.length>1?'Seven videos are':'Your video is')+' in your downloads, in the tall size for Reels, TikTok and Stories.'+(silent?' Without music, because sound could not start on this device.':'')
 }catch{$('status').textContent='Videos cannot be recorded in this browser. Try Chrome, Edge or Safari on a computer.'}
 finally{for(const b of [$('weekFilm'),...$('weekDays').querySelectorAll('[data-filmday]')])b.disabled=false}
}
$('weekDays').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('playday' in b.dataset)playDay(Number(b.dataset.playday));if('filmday' in b.dataset)saveWeekVideos([Number(b.dataset.filmday)])});
$('weekFilm').onclick=()=>saveWeekVideos([0,1,2,3,4,5,6]);
$('weekFilm').hidden=!canFilm();
