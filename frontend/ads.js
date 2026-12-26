// Ads and promos for the page designs. Both use one canvas painter, so stills and video always match.
// drawStudio, drawMovie and loadFonts are copied into exported promos with toString(). They must not use outside variables.
function drawStudio(canvas,m,images,scene,s=99){
 const c=canvas.getContext('2d'),{w,h,k,name}=m,u=Math.min(w,h)/1080,wide=w>h,tall=h/w>1.6,pad=76*u,top=tall?210*u:pad,low=tall?230*u:pad;
 const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
 const enter=(i,fn)=>{const e=ease((s-.13*i)/.75);if(e<=0)return;c.save();c.globalAlpha*=e;c.translate(0,(1-e)*50*u);fn();c.restore()};
 const box=(x,y,bw,bh,r,fill)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,bw,bh,r);else c.rect(x,y,bw,bh);if(fill){c.fillStyle=fill;c.fill()}};
 const spacing={Atelier:-.02,Grid:-.05,Nocturne:-.045,Fieldbook:-.04,Market:-.02}[name]||0;
 function measure(text,size,o){
 c.font=(o.head?m.weight:o.bold===false?400:600)+' '+size+'px "'+(o.head?m.head:m.body)+'", sans-serif';
 if('letterSpacing' in c)c.letterSpacing=(o.head?spacing*size:0).toFixed(2)+'px';
 return c.measureText(text).width
 }
 // Finds the largest size that fits the box, wraps, and returns the lines.
 function fit(text,bw,bh,o){
 text=o.head&&m.caps?text.toUpperCase():text;
 for(let size=o.size;;size*=.94){
 const last=size<=o.size*.2,lines=[];let row='',broke=false;
 for(let word of text.trim().split(/\s+/)){
 if(row&&measure(row+' '+word,size,o)>bw){lines.push(row);row=''}
 while(measure(word,size,o)>bw&&word.length>1){broke=true;let n=word.length;while(n>1&&measure(word.slice(0,n),size,o)>bw)n--;if(row){lines.push(row);row=''}lines.push(word.slice(0,n));word=word.slice(n)}
 row=row?row+' '+word:word
 }
 if(row)lines.push(row);
 const cap=size*(m.caps&&o.head?.86:.72),total=cap+(lines.length-1)*size*o.lh;
 if(last||!broke&&total<=bh&&lines.length<=(o.max||9))return {lines,size,cap,total}
 }
 }
 // y is the top of the box, or the bottom when o.up is set.
 function write(text,x,y,bw,bh,o){
 if(!text)return 0;
 o={lh:1.3,size:40,color:k.ink,...o};const f=fit(text,bw,bh,o);measure('',f.size,o);
 c.fillStyle=o.color;c.textBaseline='alphabetic';c.textAlign=o.center?'center':'left';
 const start=(o.up?y-f.total:o.mid?y+(bh-f.total)/2:y)+f.cap;
 const base=i=>start+i*f.size*o.lh;
 if(!o.rise||s>=9)f.lines.forEach((line,i)=>c.fillText(line,x+(o.center?bw/2:0),base(i)));
 else{
 // In motion each word climbs into place from behind its own line.
 const count=f.lines.join(' ').split(' ').length,step=Math.min(.1,.6/count);let n=0;c.textAlign='left';
 f.lines.forEach((line,i)=>{
 const left=x+(o.center?(bw-measure(line,f.size,o))/2:0);let done='';c.save();c.beginPath();c.rect(x-w,base(i)-f.size*(o.head&&m.caps?.95:1),w*3,f.size*1.3);c.clip();
 for(const word of line.split(' ')){const e=ease((s-.2-step*n++)/.7);if(e>0)c.fillText(word,left+(done?measure(done+' ',f.size,o):0),base(i)+(1-e)*f.size*1.35);done+=(done?' ':'')+word}
 c.restore()
 })
 }
 return f.total
 }
 function picture(i,x,y,bw,bh,clip){
 const img=images[i%images.length],zoom=s>=9?1:1+.14*(1-ease(s/1.3))+s*.016,r=zoom*Math.max(bw/img.naturalWidth,bh/img.naturalHeight),iw=img.naturalWidth*r,ih=img.naturalHeight*r;
 c.save();clip();c.clip();c.drawImage(img,x+(bw-iw)/2,y+(bh-ih)/2,iw,ih);c.restore()
 }
 function shaped(i,x,y,bw,bh){
 picture(i,x,y,bw,bh,()=>{
 if(name==='Atelier'){const r=Math.min(bw/2,bh);c.beginPath();c.moveTo(x,y+bh);c.lineTo(x,y+r);c.arc(x+r,y+r,r,Math.PI,0);c.lineTo(x+bw,y+bh);c.closePath()}
 else box(x,y,bw,bh,name==='Market'?Math.min(bw,bh)*.2:name==='Nocturne'?40*u:name==='Fieldbook'?16*u:0)
 })
 }
 function glow(x,y,r,alpha){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k.accent+alpha);g.addColorStop(1,k.accent+'00');c.fillStyle=g;c.fillRect(0,0,w,h)}
 function frame(x,y,bw,bh,color){c.strokeStyle=color;c.lineWidth=4*u;c.strokeRect(x,y,bw,bh);c.strokeRect(x+14*u,y+14*u,bw-28*u,bh-28*u)}
 function pill(text,x,y,color,ink,right){
 const size=32*u,tw=measure(text,size,{}),bw=tw+68*u,bh=80*u,left=right?x-bw:x;
 box(left,y-bh,bw,bh,name==='Grid'||name==='Poster'?0:name==='Fieldbook'?12*u:bh/2,color);
 c.fillStyle=ink;c.textAlign='left';c.textBaseline='middle';c.fillText(text,left+34*u,y-bh/2+2*u);return bw
 }
 // The shop's name, with its own logo when there is one. The logo is the last picture, and gets a plate where it would be hard to see.
 const head0=m.logo?m.logo.only?134*u:112*u:86*u;
 function brand(x,y,bw,color,on,center){
 const o={size:(m.caps?48:42)*u,head:true,color,lh:1,max:1};
 if(!m.logo)return write(m.brand,x,y,bw,50*u,{...o,center});
 const img=images[images.length-1],plate=m.logo.plates[on],edge=plate?10*u:0,bh=(m.logo.only?96:76)*u,r=Math.min((bh-edge*2)/img.naturalHeight,(m.logo.only?bw:bw*.4)/img.naturalWidth-edge*2/img.naturalWidth),iw=img.naturalWidth*r,ih=img.naturalHeight*r,gap=20*u;
 const room=bw-iw-edge*2-gap,f=m.logo.only?null:fit(m.brand,room,50*u,o),tw=f?gap+measure(f.lines[0],f.size,o):0,left=center?x+(bw-iw-edge*2-tw)/2:x,py=y+(bh-ih)/2;
 if(plate)box(left,py-edge,iw+edge*2,ih+edge*2,edge,plate);
 c.drawImage(img,left+edge,py,iw,ih);
 if(f)write(m.brand,left+iw+edge*2+gap,y,room,bh,{...o,mid:true})
 }
 // Brand on top, title in the middle, price and button below.
 function words(x,y,bw,bh,color,o){
 o={title:m.title,eyebrow:m.eyebrow,size:150,on:k.bg,button:k.accent,buttonInk:k.onAccent,...o};
 const foot=y+bh;let bar=0;
 enter(3,()=>{
 const size=46*u,cta=m.cta,tw=measure(m.price,size,{}),pw=cta?measure(cta,32*u,{})+68*u:0,stack=tw+pw+34*u>bw&&cta;
 const base=stack?foot-104*u:foot-(cta?18*u:0);
 write(m.price,x,base-size*1.1,o.center&&!cta?bw:bw-(stack||!cta?0:pw+24*u),size*1.4,{size,color,up:false,max:1,center:o.center&&!cta});
 if(cta)pill(cta,stack?x:x+bw,foot,o.button,o.buttonInk,!stack);
 bar=stack?1:0
 });
 const stacked=m.cta&&measure(m.price,46*u,{})+measure(m.cta,32*u,{})+102*u>bw,footer=(stacked?215:m.cta?122:96)*u;
 if(!o.quiet)enter(0,()=>brand(x,y,bw,color,o.on,o.center));
 const head=o.quiet?0:head0,room=bh-head-footer-34*u,eye=o.eyebrow&&room>200*u?84*u:0;
 const f=fit(o.title,bw,room-eye,{size:o.size*u,head:true,lh:m.lh});
 write(o.title,x,foot-footer-34*u,bw,room-eye,{rise:true,size:o.size*u,head:true,color:o.titleColor||color,lh:m.lh,up:true,center:o.center});
 if(eye)enter(2,()=>write(o.eyebrow,x,foot-footer-34*u-f.total-34*u,bw,eye-24*u,{size:33*u,color:o.soft||color,up:true,lh:1.25,max:2,center:o.center}))
 }
 c.save();c.fillStyle=k.bg;c.fillRect(0,0,w,h);
 if(scene==='split'){
 const loud=name==='Poster',ink=loud?k.onAccent:k.ink;
 if(loud){c.fillStyle=k.accent;c.fillRect(0,0,w,h)}
 if(name==='Nocturne')glow(wide?w*.75:w/2,wide?h/2:h*.25,Math.max(w,h)*.62,'88');
 const opts={on:loud?k.accent:k.bg,titleColor:name==='Atelier'||name==='Market'?k.link:ink,button:loud?k.onAccent:k.accent,buttonInk:loud?k.accent:k.onAccent};
 if(wide){
 const inset=['Atelier','Nocturne','Market'].includes(name)?pad:0;
 words(pad,top,w*.5-pad*1.8,h-top-low,ink,opts);
 shaped(0,w*.5+inset*.3,inset,w*.5-inset*1.3,h-inset*(name==='Atelier'?1:2))
 }else{
 const ih=(h-top-low)*(tall?.5:.46),first=['Atelier','Poster','Market'].includes(name);
 if(first){
 words(pad,top,w-2*pad,h-top-ih-(name==='Atelier'?0:pad)-54*u,ink,{...opts,size:tall?170:128});
 const y=h-ih-(name==='Atelier'?0:pad),iw=name==='Atelier'?Math.min(w-2*pad,ih*1.45):w-2*pad;shaped(0,(w-iw)/2,y,iw,ih)
 }else{
 const inset=name==='Nocturne'?pad:0;shaped(0,inset,inset?top*.6:0,w-2*inset,ih+(inset?0:top*.6));
 const y=top*.6+ih+58*u;words(pad,y,w-2*pad,h-y-low,ink,{...opts,size:tall?160:124})
 }
 }
 if(name==='Fieldbook')frame(24*u,24*u,w-48*u,h-48*u,k.bg)
 }
 if(scene==='photo'){
 const cw=wide?w*.46:w-2*pad*.7,ch=wide?h-2*pad*.7:Math.min(h*.5,690*u),x=pad*.7,y=wide?pad*.7:h-ch-(tall?low*.75:pad*.7);
 // Drawings are centered in the part the panel leaves free. Photos fill the whole picture.
 if(m.drawn){
 const fx=wide?x+cw:0,fy=0,fw=w-fx,fh=wide?h:y,side=Math.max(fw,fh)*(name==='Poster'?1.3:1.04),px=fx+(fw-side)/2,py=fy+(fh-side)/2;
 c.fillStyle=name==='Poster'?k.pop:k.soft;c.fillRect(0,0,w,h);
 if(name==='Atelier'){c.fillStyle=m.floor;c.fillRect(0,py+side*.76,w,h)}
 picture(0,px,py,side,side,()=>box(px,py,side,side,0))
 }else picture(0,0,0,w,h,()=>box(0,0,w,h,0));
 if(name==='Nocturne'){
 const g=wide?c.createLinearGradient(0,0,w*.72,0):c.createLinearGradient(0,h,0,h*.22);g.addColorStop(0,k.bg);g.addColorStop(.55,k.bg+'e6');g.addColorStop(1,k.bg+'00');c.fillStyle=g;c.fillRect(0,0,w,h);
 words(pad,y,wide?w*.44:w-2*pad,ch-pad*.4,k.ink,{size:128})
 }else if(name==='Poster'){
 const sy=wide?0:h-ch-(tall?low*.6:0);c.fillStyle=k.accent;c.fillRect(0,sy,wide?w*.48:w,h-sy);
 words(pad,sy+pad*.8,(wide?w*.48:w)-2*pad,h-sy-pad*.8-(tall?low*.8:pad*.8),k.onAccent,{size:170,on:k.accent,button:k.onAccent,buttonInk:k.accent})
 }else{
 enter(0,()=>{box(x,y,cw,ch,name==='Market'?64*u:name==='Atelier'?6*u:name==='Fieldbook'?16*u:0,k.bg);if(name==='Fieldbook')frame(x+14*u,y+14*u,cw-28*u,ch-28*u,k.ink)});
 const p=54*u;words(x+p,y+p,cw-2*p,ch-2*p,k.ink,{size:116,titleColor:name==='Atelier'||name==='Market'?k.link:k.ink})
 }
 }
 if(scene==='headline'||scene==='offer'){
 const move=s>=9?0:1-ease(s/1.6),drift=s>=9?0:s*.02,dark=name==='Nocturne',light=name==='Atelier',back=dark||light?k.bg:k.accent,ink=dark||light?k.ink:k.onAccent;
 c.fillStyle=back;c.fillRect(0,0,w,h);
 if(dark){glow(w*(.5+drift*2-move*.4),h*1.02,Math.max(w,h)*(.75+drift),'aa');glow(w/2,-h*.1,Math.max(w,h)*.45,'44')}
 if(light){c.fillStyle=k.soft;const r=Math.min(w,h)*(.43+drift*.4),peak=h*(.16-drift*.3+move*.6);c.beginPath();c.moveTo(w/2-r,h);c.lineTo(w/2-r,peak+r);c.arc(w/2,peak+r,r,Math.PI,0);c.lineTo(w/2+r,h);c.fill()}
 if(name==='Market'){c.fillStyle=k.pop;c.globalAlpha=.22;c.beginPath();c.arc(w*.92,h*.06,Math.min(w,h)*(.3*(1-move)+drift),0,7);c.arc(w*.02,h*.98,Math.min(w,h)*(.24*(1-move)+drift),0,7);c.fill();c.globalAlpha=1}
 if(name==='Grid'){c.strokeStyle=k.onAccent;c.globalAlpha=.3;c.lineWidth=2*u;for(let i=1;i<4;i++){c.beginPath();c.moveTo(w*i/4,0);c.lineTo(w*i/4,h*(1-move));c.stroke()}c.globalAlpha=1}
 if(name==='Fieldbook')frame(30*u,30*u,w-60*u,h-60*u,k.onAccent);
 const offer=scene==='offer';
 words(pad*1.15,top*1.1,w-2.3*pad,h-(top+low)*1.1,ink,{on:back,size:(light||dark?200:250)*(wide?1.3:1),title:offer?m.item:m.title,eyebrow:offer?m.who:m.eyebrow,titleColor:light?k.link:ink,button:dark||light?k.accent:k.onAccent,buttonInk:dark||light?k.onAccent:k.accent})
 }
 if(scene==='list'){
 const deep=name==='Fieldbook',back=deep?k.accent:name==='Atelier'||name==='Market'?k.soft:k.bg,ink=deep?k.onAccent:k.ink;
 c.fillStyle=back;c.fillRect(0,0,w,h);if(name==='Nocturne')glow(w*.5,0,Math.max(w,h)*.6,'77');
 const items=m.items.slice(0,wide?4:6),lw=wide?w*.36:w-2*pad,hh=wide?h-top-low:(tall?250:190)*u+head0-86*u;
 enter(0,()=>brand(pad,top,lw,ink,back));
 write(m.included,pad,top+head0+2*u,lw,hh-head0-2*u,{rise:true,size:(wide?130:120)*u,head:true,color:name==='Market'?k.link:ink,lh:m.lh});
 const x=wide?w*.46:pad,y=wide?top:top+hh+(tall?60:26)*u,bw=wide?w-x-pad:w-2*pad,foot=(wide?0:104)*u,room=h-y-low-foot,rh=Math.min(room/items.length,(tall?250:176)*u),gap=name==='Market'?16*u:0,start=y+(wide?(room-rh*items.length)/2:0);
 items.forEach((item,i)=>enter(2+i,()=>{
 const ry=start+i*rh;
 if(name==='Market')box(pad&&x,ry,bw,rh-gap,34*u,k.bg);else{c.fillStyle=ink;c.globalAlpha*=name==='Poster'?1:.35;c.fillRect(x,ry,bw,(name==='Poster'?7:2)*u);c.globalAlpha=1*ease((s-.13*(2+i))/.75)}
 const cy=ry+(rh-gap)/2,r=Math.min(25*u,rh*.24),nx=x+(name==='Market'?36*u:0);
 c.strokeStyle=name==='Market'?k.link:name==='Nocturne'?k.pop:deep?ink:k.link;c.lineWidth=6*u;c.lineCap=c.lineJoin='round';
 c.beginPath();c.moveTo(nx+r*.1,cy+r*.1);c.lineTo(nx+r*.7,cy+r*.7);c.lineTo(nx+r*1.8,cy-r*.7);c.stroke();
 write(item,nx+78*u,ry+rh*.12,bw-(nx-x)-104*u,rh*.76-gap,{size:Math.min((tall?68:56)*u,rh*.42),head:true,color:name==='Market'?k.ink:ink,lh:m.caps?1.12:1.12,mid:true,max:2})
 }));
 if(m.priced);else if(!wide)enter(3+items.length,()=>write(m.price,pad,h-low-46*u,w-2*pad,60*u,{size:46*u,color:ink,max:1}));
 else enter(3+items.length,()=>write(m.price,pad,h-low-46*u,lw,60*u,{size:46*u,color:ink,max:1}))
 }
 c.restore()
}
function drawMovie(canvas,m,images,time){
 const n=m.scenes.length,len=m.duration/n,t=Math.min(m.duration-.0001,Math.max(0,time)),i=Math.floor(t/len),s=t-i*len,cut=.55;
 // A new scene waits for the old words to clear before its own arrive.
 const hold=i&&m.transition!=='Cut'?Math.max(s-.35,0):s;
 if(!i||s>=cut||m.transition==='Cut'){drawStudio(canvas,m,images,m.scenes[i],hold);return}
 const p=s/cut,e=p*p*(3-2*p),off=canvas.spare||(canvas.spare=document.createElement('canvas')),c=canvas.getContext('2d');
 off.width=m.w;off.height=m.h;
 drawStudio(canvas,m,images,m.scenes[i-1],len+s-(i>1?.35:0));drawStudio(off,m,images,m.scenes[i],hold);
 c.save();if(m.transition==='Wipe'){c.beginPath();c.rect(0,m.h*(1-e),m.w,m.h);c.clip()}else c.globalAlpha=e;
 c.drawImage(off,0,0);c.restore()
}
function loadFonts(m){return Promise.all([(m.weight)+' 40px "'+m.head+'"','400 40px "'+m.body+'"','600 40px "'+m.body+'"'].map(f=>document.fonts.load(f,'Aa')))}
const adLayouts=[['photo','Full picture'],['split','Side by side'],['headline','Headline'],['list','What is included']];
// Everything the painter may see. Only public wording goes in: no checkout link, orders or planner numbers.
function adModel(d,index=formatIndex){
 const [format,w,h]=formats[index],l=look(d),items=listOf(d.features),title=d.headline||d.item||'Your offer',list=frames(d);
 const {bg,ink,accent,soft,pop,onAccent,link:tint}=l,url=link(d),extra=offers(d),priced=!items.length&&extra.length;
 // With nothing listed as included, the list shows what else there is to buy.
 if(priced)items.push(...[{name:d.item||title,price:d.price===''?'':cost(d)},...extra].map(o=>o.name+(o.price&&', '+o.price)));
 const scenes=[{Photo:'photo',Split:'split',Headline:'headline'}[d.opening]||'photo',...(items.length?['list']:[]),'offer'];
 const own=d.logo==='None'?'':ownLogo(d),shown=list.length?list:['data:image/svg+xml;charset=utf-8,'+encodeURIComponent(illustration(d,1000,1000))];
 return {name:l.name,drawn:!list.length,...(own?{logo:{only:d.logo==='Only',plates:Object.fromEntries([bg,soft,accent].map(on=>[on,logoPlate(d,on)]))}}:{}),floor:mix(soft,ink,.12),format,w,h,k:{bg,ink,accent,soft,pop,onAccent,link:tint},head:l.design.head,body:l.design.body,weight:l.design.weight,caps:Boolean(l.design.caps),lh:l.name==='Poster'?1.04:1.02,
 brand:d.brand||'Your brand',item:d.item||title,who:d.who?'For '+d.who:'',title,eyebrow:title===d.item?(d.who?'For '+d.who:''):d.item,price:cost(d),cta:url?d.callout||(d.pay?'Order now':'Request yours'):'',items,included:priced?'For sale':(sectionWords[l.name]||sectionWords.Atelier)[0],...(priced?{priced}:{}),
 duration:Number(d.seconds)||9,transition:d.transition,music:d.music==='On',scenes,
 images:own?[...shown,own]:shown}
}
function studioMovie(m,d){
 const encoded=JSON.stringify(m).replaceAll('<','\\u003c');
 return '<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>'+esc(m.brand)+'</title><style>'+fontCss(look(d).design.fonts)+'body{margin:0;background:#111118;height:100dvh;display:grid;place-content:center;justify-items:center;gap:12px}canvas{max-height:88dvh;max-width:100vw}button{border:0;padding:12px 26px;border-radius:22px;font-size:16px;cursor:pointer}</style><canvas width="'+m.w+'" height="'+m.h+'" role="img" aria-label="'+esc(m.title)+'"></canvas><button>Play</button><script>'+[drawStudio,drawMovie,loadFrames,loadFonts,...(m.music?[composeSound,soundPlayer]:[])].map(String).join(';')+';const m='+encoded+',c=document.querySelector("canvas"),b=document.querySelector("button");Promise.all([loadFrames(m),loadFonts(m)]).then(([images])=>{let running=false,base=0,start=0,id;const sound=m.music&&window.AudioContext?soundPlayer(m.name,m.duration):null;function tick(now){const at=((now-start)/1000)%m.duration;if(at<base-1)sound?.start(at);base=at;drawMovie(c,m,images,base);id=requestAnimationFrame(tick)}b.onclick=()=>{running=!running;b.textContent=running?"Pause":"Play";if(running){sound?.start(base);start=performance.now()-base*1000;tick(performance.now())}else{sound?.stop();cancelAnimationFrame(id)}};drawMovie(c,m,images,1.6);if(!sound&&!matchMedia("(prefers-reduced-motion: reduce)").matches)b.click()})</script></html>'
}
// A plain, uncompressed ZIP. Photos and PNGs are already compressed, so nothing is lost by storing them as they are.
function zip(entries){
 const table=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
 const crc=b=>{let v=~0;for(const x of b)v=table[(v^x)&255]^v>>>8;return ~v>>>0};
 const parts=[],central=[];let offset=0;
 for(const [name,data] of entries){
 const bytes=typeof data==='string'?new TextEncoder().encode(data):data,file=new TextEncoder().encode(name),head=new DataView(new ArrayBuffer(30)),dir=new DataView(new ArrayBuffer(46)),sum=crc(bytes);
 head.setUint32(0,0x04034b50,true);dir.setUint32(0,0x02014b50,true);dir.setUint16(4,20,true);
 for(const [v,at] of [[head,4],[dir,6]]){v.setUint16(at,20,true);v.setUint16(at+2,0x800,true);v.setUint16(at+8,0x21,true);v.setUint32(at+10,sum,true);v.setUint32(at+14,bytes.length,true);v.setUint32(at+18,bytes.length,true);v.setUint16(at+22,file.length,true)}
 dir.setUint32(42,offset,true);parts.push(new Uint8Array(head.buffer),file,bytes);central.push(new Uint8Array(dir.buffer),file);offset+=30+file.length+bytes.length
 }
 const size=central.reduce((n,x)=>n+x.length,0),end=new DataView(new ArrayBuffer(22));
 end.setUint32(0,0x06054b50,true);end.setUint16(8,entries.length,true);end.setUint16(10,entries.length,true);end.setUint32(12,size,true);end.setUint32(16,offset,true);
 return new Blob([...parts,...central,new Uint8Array(end.buffer)],{type:'application/zip'})
}
