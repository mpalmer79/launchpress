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
 const img=images[i%images.length],zoom=s>=9?1:1+.14*(1-ease(s/1.3))+s*.016,r=zoom*Math.max(bw/img.naturalWidth,bh/img.naturalHeight),cut=m.cuts?.includes(i),own=!m.drawn&&!cut&&s<9,go=own?(i+m.scenes.indexOf(scene)+4)%4:0,far=Math.min(1,s/4.5),near=[zoom,1.13,1.13,1.17-.13*far][go]+(go?.1*(1-ease(s/1.3)):0),fit=cut?zoom*Math.min(bw/img.naturalWidth,bh/img.naturalHeight):r/zoom*near,iw=img.naturalWidth*fit,ih=img.naturalHeight*fit,mx=go===1?(far-.5)*.12*bw:0,my=go===2?(.5-far)*.12*bh:0;
 c.save();clip();c.clip();if(cut){c.fillStyle=k.soft;c.fillRect(x,y,bw,bh);if(s<9){c.translate(x+bw/2,y+bh/2);c.rotate(Math.sin(s*1.4)*.022);c.translate(-x-bw/2,-y-bh/2+Math.sin(s*2)*bh*.011)}}c.drawImage(img,x+(bw-iw)/2+mx,y+(bh-ih)/2+my,iw,ih);c.restore()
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
 if(!o.quiet)enter(0,()=>brand(x,y,bw-(o.beside||0),color,o.on,o.center));
 const head=o.quiet?0:head0,room=bh-head-footer-34*u-(o.clear||0),eye=o.eyebrow&&room>200*u?84*u:0;
 const f=fit(o.title,bw,room-eye,{size:o.size*u,head:true,lh:m.lh});
 write(o.title,x,foot-footer-34*u,bw,room-eye,{rise:true,size:o.size*u,head:true,color:o.titleColor||color,lh:m.lh,up:true,center:o.center});
 if(eye)enter(2,()=>write(o.eyebrow,x,foot-footer-34*u-f.total-34*u,bw,eye-24*u,{size:33*u,color:o.soft||color,up:true,lh:1.25,max:2,center:o.center}))
 }
 // The sale sticker: the old price crossed out, the new one and the last day. In motion it pops on after the words.
 const saleR=(tall?180:148)*u,hang=m.season?48*u:0;
 function sticker(x,y,on){
 if(!m.sale)return;const t=s>=9?1:Math.min(1,(s-.6)/.5);if(t<=0)return;
 const r=saleR,[fill,ink]=m.sale.paint[on]||m.sale.paint.photo,down=m.sale.until?0:r*.12,z=1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2);
 c.save();c.translate(x,y);c.rotate(.14+(s>=9?0:Math.sin(s*2.2)*.035));c.scale(z,z);c.beginPath();for(let i=0;i<36;i++){const a=i*Math.PI/18,q=i%2?r*.91:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fillStyle=fill;c.fill();
 const o={color:ink,center:true,mid:true,max:1};write(m.sale.was,-r*.6,down-r*.68,r*1.2,r*.32,{...o,size:r*.27});
 const f=fit(m.sale.was,r*1.2,r*.32,{lh:1.3,size:r*.27,max:1}),half=measure(m.sale.was,f.size,{})/2+r*.05;c.fillStyle=ink;c.fillRect(-half,down-r*.535,half*2,r*.035);
 write(m.sale.now,-r*.76,down-r*.36,r*1.52,r*.66,{...o,head:true,size:r*.66});if(m.sale.until)write(m.sale.until,-r*.62,r*.34,r*1.24,r*.38,{...o,max:2,size:r*.18,lh:1.15});
 c.restore()
 }
 // The season's garland hangs in the free edge above everything. On pictures it gets a soft shadow.
 let under='';
 function garland(){
 const g=m.season,z=(tall?1.9:1)*u,colors=g.by[under]||g.photo,n=Math.max(6,Math.round(w/(116*z))),swag=w/(wide?4:3),drop=x=>{const t=x%swag/swag;return z*(26*4*t*(1-t)-3)};
 if(!g.by[under]){c.shadowColor='#00000066';c.shadowBlur=10*z}
 c.lineWidth=2.5*z;c.strokeStyle=colors[colors.length-1];c.beginPath();for(let x=0;x<=w;x+=w/120)c.lineTo(x,drop(x));c.stroke();
 for(let i=0;i<n;i++){
 const x=(i+.5)*w/n;c.save();c.translate(x,drop(x));c.rotate(((i*37)%7-3)*.045+(s<9?Math.sin(s*2.4+i*1.3)*.09:0));c.scale(.4*z,.4*z);c.translate(0,50);
 c.fillStyle=colors[i%colors.length];c.fill(new Path2D(g.paths[i%g.paths.length]),'evenodd');c.restore()
 }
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
 shaped(0,w*.5+inset*.3,inset,w*.5-inset*1.3,h-inset*(name==='Atelier'?1:2));
 sticker(w-pad*.8-saleR,pad*.8+hang+saleR,'photo')
 }else{
 const ih=(h-top-low)*(tall?.5:.46),first=['Atelier','Poster','Market'].includes(name);
 if(first){
 under=opts.on;words(pad,top,w-2*pad,h-top-ih-(name==='Atelier'?0:pad)-54*u,ink,{...opts,size:tall?170:128});
 const y=h-ih-(name==='Atelier'?0:pad),iw=name==='Atelier'?Math.min(w-2*pad,ih*1.45):w-2*pad;shaped(0,(w-iw)/2,y,iw,ih);sticker(w-pad*.7-saleR,y+saleR+(name==='Atelier'?0:20*u),'photo')
 }else{
 const inset=name==='Nocturne'?pad:0;shaped(0,inset,inset?top*.6:0,w-2*inset,ih+(inset?0:top*.6));
 const y=top*.6+ih+58*u;words(pad,y,w-2*pad,h-y-low,ink,{...opts,size:tall?160:124});sticker(w-pad*(inset?1.4:.8)-saleR,Math.max(top*.75,pad*.8)+(inset?30*u:0)+hang+saleR,'photo')
 }
 }
 if(name==='Fieldbook')frame(24*u,24*u,w-48*u,h-48*u,k.bg)
 }
 if(scene==='photo'){
 const cw=wide?w*.46:w-2*pad*.7,ch=wide?h-2*pad*.7:Math.min(h*.5,690*u),x=pad*.7,y=wide?pad*.7:h-ch-(tall?low*.75:pad*.7);
 // Drawings are centered in the part the panel leaves free. Photos fill the whole picture.
 const cut=m.cuts?.includes(0);if(m.drawn||cut){
 const fx=wide?x+cw:0,fy=0,fw=w-fx,fh=wide?h:y,side=cut?Math.min(fw,fh)*1.06:Math.max(fw,fh)*(name==='Poster'?1.3:1.04),px=fx+(fw-side)/2,py=fy+(fh-side)/2;
 c.fillStyle=name==='Poster'&&!cut?k.pop:k.soft;c.fillRect(0,0,w,h);
 if(name==='Atelier'&&!cut){c.fillStyle=m.floor;c.fillRect(0,py+side*.76,w,h)}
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
 sticker(w-pad*.7-saleR,(tall?top*.75:pad*.7)+hang+saleR,'photo')
 }
 if(scene==='headline'||scene==='offer'){
 const move=s>=9?0:1-ease(s/1.6),drift=s>=9?0:s*.02,dark=name==='Nocturne',light=name==='Atelier',back=dark||light?k.bg:k.accent,ink=dark||light?k.ink:k.onAccent;
 c.fillStyle=under=back;c.fillRect(0,0,w,h);
 if(dark){glow(w*(.5+drift*2-move*.4),h*1.02,Math.max(w,h)*(.75+drift),'aa');glow(w/2,-h*.1,Math.max(w,h)*.45,'44')}
 if(light){c.fillStyle=k.soft;const r=Math.min(w,h)*(.43+drift*.4),peak=h*(.16-drift*.3+move*.6);c.beginPath();c.moveTo(w/2-r,h);c.lineTo(w/2-r,peak+r);c.arc(w/2,peak+r,r,Math.PI,0);c.lineTo(w/2+r,h);c.fill()}
 if(name==='Market'){c.fillStyle=k.pop;c.globalAlpha=.22;c.beginPath();c.arc(w*.92,h*.06,Math.min(w,h)*(.3*(1-move)+drift),0,7);c.arc(w*.02,h*.98,Math.min(w,h)*(.24*(1-move)+drift),0,7);c.fill();c.globalAlpha=1}
 if(name==='Grid'){c.strokeStyle=k.onAccent;c.globalAlpha=.3;c.lineWidth=2*u;for(let i=1;i<4;i++){c.beginPath();c.moveTo(w*i/4,0);c.lineTo(w*i/4,h*(1-move));c.stroke()}c.globalAlpha=1}
 if(name==='Fieldbook')frame(30*u,30*u,w-60*u,h-60*u,k.onAccent);
 const offer=scene==='offer';
 words(pad*1.15,top*1.1,w-2.3*pad,h-(top+low)*1.1,ink,{on:back,size:(light||dark?200:250)*(wide?1.3:1),title:offer?m.item:m.title,eyebrow:offer?m.who:m.eyebrow,titleColor:light?k.link:ink,button:dark||light?k.accent:k.onAccent,buttonInk:dark||light?k.onAccent:k.accent,...(m.sale?{beside:saleR*2,clear:Math.max(0,saleR*1.85-head0)}:{})});
 sticker(w-pad*1.15-saleR,top*1.1+saleR*.8,back)
 }
 if(scene==='list'){
 const deep=name==='Fieldbook',back=deep?k.accent:name==='Atelier'||name==='Market'?k.soft:k.bg,ink=deep?k.onAccent:k.ink;
 c.fillStyle=under=back;c.fillRect(0,0,w,h);if(name==='Nocturne')glow(w*.5,0,Math.max(w,h)*.6,'77');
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
 // Every product side by side. One with a photo shows it, one without gets its name in large type.
 if(scene==='range'){
 const tiles=m.tiles.slice(0,wide?8:9),n=tiles.length,gap=20*u,x=pad,bw=w-2*pad,title=(tall?230:150)*u,y=top+head0+(wide?0:title),foot=(m.cta?112:0)*u,bh=h-y-low-foot;
 under=k.bg;if(name==='Nocturne')glow(w*.5,0,Math.max(w,h)*.6,'66');
 if(wide){enter(0,()=>brand(pad,top,bw*.4,k.ink,k.bg));const tw=measure(m.caps?m.rangeTitle.toUpperCase():m.rangeTitle,62*u,{head:true});write(m.rangeTitle,w-pad-tw,top-6*u,tw+9*u,70*u,{size:62*u,head:true,color:k.link,lh:1,max:1})}
 else{enter(0,()=>brand(pad,top,bw,k.ink,k.bg));write(m.rangeTitle,pad,top+head0,bw,title-46*u,{rise:true,size:(tall?150:110)*u,head:true,color:k.link,lh:m.lh,max:2})}
 // The grid whose tiles come closest to square, with the fuller rows last.
 let cols=1,best=1e9;for(let q=1;q<=n;q++){const r=Math.ceil(n/q),off=Math.abs(Math.log((bw/q)/(bh/r)/(m.kinds?.72:1)))+(q*r-n)*.12;if(off<best){best=off;cols=q}}
 const rows=Math.ceil(n/cols),rh=(bh-gap*(rows-1))/rows,first=n-cols*(rows-1);let at=0;
 for(let r=0;r<rows;r++){
 const many=r?cols:first,tw=(bw-gap*(many-1))/many;
 for(let q=0;q<many;q++){
 const t=tiles[at],i=at++,tx=x+q*(tw+gap),ty=y+r*(rh+gap),round={Market:44,Nocturne:30,Fieldbook:14,Atelier:8}[name]*u||0,p=Math.min(34*u,tw*.09);
 enter(1+i*.7,()=>{
 // A color or scent is shown whole, with its name underneath.
 if(m.kinds){
 const ih=rh-78*u,s=Math.min(tw,ih);box(tx,ty,tw,ih,round,t.tint||k.soft);
 if(t.tint)picture(t.at,tx+(tw-s)/2,ty+(ih-s)/2,s,s,()=>box(tx,ty,tw,ih,round));else picture(t.at,tx,ty,tw,ih,()=>box(tx,ty,tw,ih,round));
 write(t.name,tx,ty+ih+16*u,tw,58*u,{size:46*u,head:true,color:k.ink,max:1,lh:1.1});return
 }
 const broad=tw>rh*1.5;
 if(t.at>=0&&broad&&m.drawn&&!t.at){
 // A drawing in a wide tile stands beside its name, so nothing covers it.
 box(tx,ty,tw,rh,round,k.soft);picture(0,tx+tw*.5,ty,tw*.5,rh,()=>box(tx+tw*.5,ty,tw*.5,rh,round));
 write(t.name,tx+p,ty+p,tw*.5-2*p,rh*.62-p,{size:Math.min(100*u,rh*.34),head:true,lh:m.caps?1.1:1.05,max:3});if(t.price)write(t.price,tx+p,ty+rh-p,tw*.5-2*p,rh*.24,{size:44*u,max:1,up:true,lh:1})
 }else if(t.at>=0){
 const over=m.drawn&&!t.at?Math.min(rh*.36,118*u)*.8:0;if(over)box(tx,ty,tw,rh,round,k.soft);picture(t.at,tx,ty,tw,rh-over,()=>box(tx,ty,tw,rh-over,round));
 const long=t.name.length>24,lh=Math.min(rh*(long?.5:.38),((t.price?122:78)+(long?46:0))*u),lx=tx+p*.6,ly=ty+rh-lh-p*.6,lw=(broad?Math.min(tw,rh*1.5):tw)-p*1.2;box(lx,ly,lw,lh,round*.6,k.bg);
 write(t.name,lx+p*.7,ly+lh*.14,lw-p*1.4,lh*(t.price?(long?.48:.36):.72),{size:44*u,head:true,color:k.ink,max:long?2:1,lh:1.08,mid:true});if(t.price)write(t.price,lx+p*.7,ly+lh*(long?.72:.62),lw-p*1.4,lh*(long?.17:.22),{size:32*u,color:k.link,max:1,lh:1,mid:true})
 }else{
 const loud=i%2===0;box(tx,ty,tw,rh,round,loud?k.accent:k.soft);const color=loud?k.onAccent:k.ink;
 write(t.name,tx+p,ty+p,tw-2*p,rh*.62-p,{size:Math.min(120*u,rh*.36),head:true,color,lh:m.caps?1.1:1.05,max:3});if(t.price)write(t.price,tx+p,ty+rh-p,tw-2*p,rh*.24,{size:44*u,color,max:1,up:true,lh:1})
 }
 })
 }
 }
 if(m.cta)enter(2+n,()=>{pill(m.cta,w-pad,h-low,k.accent,k.onAccent,true);if(m.tiles.length>n)write(m.more||'And more',pad,h-low-58*u,bw*.5,44*u,{size:38*u,max:1})})
 }
 // Real words from a customer, as large as they fit.
 if(scene==='quote'){
 const loud=name==='Poster'||name==='Fieldbook',back=loud?k.accent:name==='Market'||name==='Atelier'?k.soft:k.bg,ink=loud?k.onAccent:k.ink,strong=loud?k.onAccent:k.link,foot=h-low,bw=wide?w*.53-pad:w-2*pad,row=150*u;
 c.fillStyle=under=back;c.fillRect(0,0,w,h);if(name==='Nocturne')glow(w*.1,h*.2,Math.max(w,h)*.7,'77');
 if(wide)shaped(0,w*.58,name==='Poster'||name==='Grid'?0:pad,w*.42-(name==='Poster'||name==='Grid'?0:pad),h-(name==='Poster'||name==='Grid'?0:name==='Atelier'?pad:2*pad));
 enter(0,()=>brand(pad,top,bw,ink,back));
 const y=top+head0+18*u;enter(1,()=>{measure('',400*u,{head:true});c.fillStyle=strong;c.textAlign='left';c.textBaseline='alphabetic';const mark=c.measureText('\u201c');c.fillText('\u201c',pad+(mark.actualBoundingBoxLeft||0),y+14*u+(mark.actualBoundingBoxAscent||290*u))});
 const from=y+(tall?215:180)*u,room=foot-row-40*u-from,words={size:(tall?150:128)*u,head:true,color:ink,lh:m.lh+.04};
 write(m.quote.says,pad,from+Math.max(0,(room-fit(m.quote.says,bw,room,words).total)*(tall?.3:0)),bw,room,{...words,rise:true});
 enter(3,()=>{
 let x=pad;const r=wide?0:66*u,cta=m.cta&&measure(m.cta,32*u,{})+68*u;
 if(r){picture(0,x,foot-2*r,2*r,2*r,()=>{c.beginPath();c.arc(x+r,foot-r,r,0,7);if(m.drawn){c.fillStyle=k.bg;c.fill()}});x+=2*r+26*u}
 const left=pad+bw-x-(cta?cta+24*u:0);if(m.quote.who)write(m.quote.who,x,foot-(r?2*r:80*u),left,r?2*r:80*u,{size:42*u,color:ink,mid:true,max:2,lh:1.2});
 if(cta)pill(m.cta,pad+bw,foot-(r?r-40*u:0),loud?k.onAccent:k.accent,loud?k.accent:k.onAccent,true)
 })
 }
 // The product alone springs onto a turning sunburst, or a photo opens like a lens. Then the words move in beside it.
 if(scene==='reveal'){
 const dark=name==='Nocturne',up=ease((s-1.1)/.8),pw=w*.46*up,ph=h*(tall?.42:.4)*up,aw=wide?w-pw:w,ah=wide?h:h-ph,cy=wide?h*.52:(ah+top+head0)/2-(tall?70*u:0),cx=aw/2,room=wide?h-2*pad-head0:ah-top-head0;
 c.fillStyle=under=dark?k.bg:k.soft;c.fillRect(0,0,w,h);if(dark)glow(cx,cy,Math.max(w,h)*.55,'88');
 if(m.hero>=0){
 c.save();c.translate(cx,cy);c.rotate(s>=9?0:s*.11);c.globalAlpha=(dark?.2:.13)*ease(s/.9);c.fillStyle=k.accent;const far=Math.max(w,h)*1.3;for(let i=0;i<14;i++){const a=i*Math.PI/7;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*far,Math.sin(a)*far);c.lineTo(Math.cos(a+.22)*far,Math.sin(a+.22)*far);c.fill()}c.restore();
 const t=s>=9?1:Math.min(1,Math.max(0,(s-.15)/.75)),z=1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2),img=images[m.hero],r=Math.min(aw*.86/img.naturalWidth,room*(tall?.92:1.02)/img.naturalHeight)*Math.max(0,z),iw=img.naturalWidth*r,ih=img.naturalHeight*r,lift=s>=9?0:Math.sin(s*2)*9*u;
 if(t>0){c.save();c.globalAlpha=.16*t;c.fillStyle='#000';c.beginPath();c.ellipse(cx,cy+ih*.45,iw*.34,ih*.035,0,0,7);c.fill();c.restore();c.save();c.translate(cx,cy-lift);c.rotate(s>=9?0:Math.sin(s*1.3)*.025-(1-t)*.5);c.drawImage(img,-iw/2,-ih/2,iw,ih);c.restore()}
 }else{const r=Math.hypot(aw,ah)*.51*ease((s-.1)/1.2);if(r>0)picture(0,0,0,aw,ah,()=>{c.beginPath();c.arc(aw/2,ah/2,r,0,7)})}
 if(m.hero>=0)enter(0,()=>brand(pad,top,(wide?aw:w)-2*pad-(m.sale?saleR*1.6:0),k.ink,dark?k.bg:k.soft));
 if(up>0){
 const px=wide?w-pw:0,py=wide?0:h-ph,back=dark?k.soft:k.accent,ink=dark?k.ink:k.onAccent;c.fillStyle=back;c.fillRect(px,py,w,h);
 const was=s;s=s>=9?s:s-1.2;c.save();c.beginPath();c.rect(px,py,w,h);c.clip();words(px+pad,py+(wide?pad:pad*.7),(wide?w*.46:w)-2*pad,wide?h-2*pad:h*(tall?.42:.4)-pad*.7-(tall?low*.8:pad*.75),ink,{size:wide?150:132,on:back,quiet:m.hero>=0,button:dark?k.accent:k.onAccent,buttonInk:dark?k.onAccent:k.accent});c.restore();s=was
 }
 sticker((wide?aw:w)-pad*.7-saleR,(tall?top*.75:pad*.7)+hang+saleR,'photo')
 }
 // One color, scent or product at a time, as large as it goes.
 if(scene.startsWith('pick')){
 const i=Number(scene.slice(4)),n=m.tiles.length,t=m.tiles[i],plain=t.at<0,aw=wide&&!plain?w*.58:w,ph=wide?h:h*(tall?.34:.31),ah=wide||plain?h:h-ph,move=s>=9?0:1-ease(s/.8),back=plain?k.accent:k.bg,ink=plain?k.onAccent:k.ink;
 c.fillStyle=under=back;c.fillRect(0,0,w,h);
 if(!plain){
 c.fillStyle=under=t.tint||k.soft;c.fillRect(0,0,aw,ah);const side=Math.min(aw,ah)*(tall?1:1.02);
 if(t.tint){c.save();c.beginPath();c.rect(0,0,aw,ah);c.clip();picture(t.at,(aw-side)/2+move*aw*.5,(ah-side)/2+(tall?top*.2:0),side,side,()=>box((aw-side)/2+move*aw*.5,0,side,ah,0));c.restore()}else picture(t.at,0,0,aw,ah,()=>box(0,0,aw,ah,0))
 }
 const x=wide&&!plain?aw+pad*.8:pad,bw=(wide&&!plain?w-aw:w)-(wide&&!plain?1.6:2)*pad,y=wide?h*.24:plain?h*.3:ah+pad*.62,bh=wide?h*.5:plain?h*.4:ph-pad*.62-(tall?low*.75:pad*.75)-44*u,gap=12*u,each=Math.min(90*u,(bw-gap*(n-1))/n);
 enter(0,()=>write(m.rangeTitle,x,y,bw,40*u,{size:34*u,color:plain?ink:k.link,max:1}));
 const price=t.price?(tall?78:66)*u:0;write(t.name,x,y+62*u,bw,bh-62*u-price,{rise:true,size:(tall?190:150)*u,head:true,color:ink,lh:m.lh,max:3,mid:wide||plain});
 if(t.price)enter(3,()=>write(t.price,x,y+bh,bw,56*u,{size:50*u,color:ink,max:1,up:true}));
 for(let q=0;q<n;q++){c.save();c.globalAlpha=q===i?1:.25;box(x+q*(each+gap),y+bh+30*u,each,9*u,5*u,plain?ink:k.link);c.restore()}
 }
 // The seller's photos, full size, with one true line on each.
 if(scene.startsWith('shot')){
 const i=Number(scene.slice(4)),n=m.story.length,text=m.story[i],odd=i%2,back=odd?k.bg:k.accent,ink=odd?k.ink:k.onAccent,edge=pad*.7,bw=wide?w*.46:w-2*edge,size=(tall?104:wide?84:88)*u;
 picture(i,0,0,w,h,()=>box(0,0,w,h,0));
 if(text){
 const f=fit(text,bw-2*edge,h*.3,{size,head:true,lh:m.lh}),bh=f.total+150*u,y=h-bh-(tall?low*.75:edge),come=s>=9?1:ease((s-.25)/.6),was=s;c.save();c.globalAlpha=come;c.translate(0,(1-come)*70*u);box(edge,y,bw,bh,{Market:44*u,Nocturne:28*u,Fieldbook:14*u}[name]||0,back);
 s=s>=9?s:Math.max(0,s-.45);write(m.brand,edge*2,y+40*u,bw-2*edge,40*u,{size:32*u,color:ink,max:1});write(text,edge*2,y+100*u,bw-2*edge,f.total+10*u,{rise:true,size,head:true,color:ink,lh:m.lh});c.restore();s=was
 }
 const each=(w-2*edge-(n-1)*12*u)/n;for(let q=0;q<n;q++){c.save();c.fillStyle='#ffffff';c.shadowColor='#00000080';c.shadowBlur=8*u;c.globalAlpha=q<=i?1:.45;c.fillRect(edge+q*(each+12*u),(tall?top*.8:edge*.6)+hang,each,6*u);c.restore()}
 }
 // How to order, one step at a time. The drawing writes itself.
 if(scene.startsWith('step')){
 const i=Number(scene.slice(4)),[back,ink]=[[k.accent,k.onAccent],[k.soft,k.ink],[k.bg,k.ink]][i%3],r=(tall?190:wide?165:150)*u,cy=wide?h*.5:tall?h*.4:h*.41,x=wide?w*.44:pad,bw=w-x-pad;
 c.fillStyle=under=back;c.fillRect(0,0,w,h);if(name==='Nocturne'&&i%3!==0)glow(w*.2,h*.5,Math.max(w,h)*.6,'66');
 enter(0,()=>brand(pad,top,w-2*pad,ink,back));
 const cx=pad+r,z=ease(s/.7),[dot,line]=i%3?[k.accent,k.onAccent]:[k.onAccent,k.accent];c.save();c.translate(cx,cy);c.scale(z,z);box(-r,-r,2*r,2*r,name==='Poster'||name==='Grid'?0:name==='Fieldbook'?36*u:r,dot);
 c.scale(r/18,r/18);c.translate(-12,-12);c.strokeStyle=line;c.lineWidth=1.5;c.lineCap=c.lineJoin='round';if(s<9){c.setLineDash([90,90]);c.lineDashOffset=90*(1-ease((s-.35)/1.5))}c.stroke(new Path2D(m.steps[i][1]));c.restore();
 if(!wide)enter(1,()=>write((i+1)+' / '+m.steps.length,cx+r+44*u,cy-30*u,w-cx-r-pad-44*u,60*u,{size:58*u,color:ink,max:1,mid:true}));
 const y=wide?h*.24:cy+r+54*u;if(wide)enter(1,()=>write((i+1)+' / '+m.steps.length,x,y-10*u,bw,60*u,{size:52*u,color:ink,max:1}));
 write(m.steps[i][0],x,wide?y+70*u:y,bw,wide?h*.5:h-y-low,{rise:true,size:(tall?190:wide?170:140)*u,head:true,color:ink,lh:m.lh,max:4,mid:wide})
 }
 // The old price is struck through and the sale price lands in its place.
 if(scene==='drop'&&m.sale){
 const light=name==='Atelier'||name==='Nocturne',back=light?k.bg:k.accent,ink=light?k.ink:k.onAccent,strong=light?k.link:k.onAccent,bw=w-2*pad,strike=ease((s-.9)/.45),land=ease((s-1.45)/.55),oy=top+head0+(tall?150:20)*u,oh=h*(wide?.24:.2);
 c.fillStyle=under=back;c.fillRect(0,0,w,h);if(name==='Nocturne')glow(w/2,h*.6,Math.max(w,h)*.7,'88');
 enter(0,()=>brand(pad,top,bw,ink,back,true));
 enter(1,()=>{const o={size:oh*.8,color:ink,center:true,max:1,mid:true,lh:1};write(m.sale.was,pad,oy,bw,oh,o);const f=fit(m.sale.was,bw,oh,o),half=measure(m.sale.was,f.size,{})/2+22*u;c.fillStyle=strong;if(strike>0)c.fillRect(w/2-half,oy+oh/2-6*u,half*2*strike,13*u)});
 if(land>0){const ny=oy+oh+20*u,nh=h*(wide?.36:.33),z=1+(1-land)*1.3;c.save();c.globalAlpha=land;c.translate(w/2,ny+nh/2);c.scale(z,z);write(m.sale.now,-bw/2,-nh/2,bw,nh,{size:nh*1.15,head:true,color:strong,center:true,max:1,mid:true,lh:1});c.restore()}
 enter(15,()=>write(m.sale.until||m.item,pad,tall?oy+oh+h*.33+100*u:h-low-30*u,bw,90*u,{size:(tall?66:56)*u,color:ink,center:true,up:!tall,max:2,lh:1.2}))
 }
 if(m.season){c.restore();c.save();garland()}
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
const adLayouts=[['photo','Full picture'],['split','Side by side'],['headline','Headline'],['list','What is included'],['range','Everything for sale'],['quote','Customer words']];
const layoutsFor=d=>adLayouts.filter(([id])=>id==='range'?offers(d).length||adChoices(d).length:id==='quote'?kindWords(d).length:id!=='list'||listOf(d.features).length||offers(d).length).map(([id,label])=>[id,id==='range'?!offers(d).length?'Every choice':serviceLevel(d)?'Everything you offer':label:label]);
// Ads can be about any product. The others borrow the shop's look, with their own name, price, photo and link.
let adOffer='';
function aboutOffer(d,o){
 const shot=shotOf(d,o.name),https=o.url.startsWith('https');
 return {...d,...(d.sells==='services'&&besideService(d,o.name)?{sells:'digital',unit:''}:{}),sale:'',item:o.name,headline:'',subhead:'',features:'',benefits:'',others:'',choices:'',quotes:'',artKind:!d.brief&&/\b(bowls?|plates?|dish(es)?|platters?)\b/i.test(o.name)?'food':'auto',priceText:o.price||(briefOf(d)?'':tell(d,'Ask for a price')),price:o.price?d.price:'',pay:https?o.url:'',email:https?'':d.email,callout:https?d.callout:'',media:shot?'custom':'art',picture:shot,cutouts:isCut(d,shot)?'picture':'',...Object.fromEntries(photoKeys.slice(1).map(k=>[k,''])),cover:'0'}
}
const adAbout=d=>{const o=offers(d).find(x=>x.name===adOffer);return o?aboutOffer(d,o):d};
const adPicker=d=>{const list=offers(d);return list.length?'<label class=adPick>Make it about<select id=adPick data-key=pick><option value="">'+esc(d.item||'Main product')+'</option>'+list.map(o=>'<option value="'+esc(o.name)+'"'+(o.name===adOffer?' selected':'')+'>'+esc(o.name)+'</option>').join('')+'</select></label>':''};
// Everything the painter may see. Only public wording goes in: no checkout link, orders or planner numbers.
function adModel(d,index=formatIndex){
 const [format,w,h]=formats[index],l=look(d),items=listOf(d.features),title=d.headline||d.item||tell(d,'Your offer'),list=frames(d);
 const {bg,ink,accent,soft,pop,onAccent,link:tint}=l,url=link(d),extra=offers(d),kinds=adChoices(d),priced=!items.length&&extra.length,quote=kindWords(d)[0];
 // With nothing listed as included, the list shows what else there is to buy.
 if(priced)items.push(...[{name:d.item||title,price:hasPrice(d)?cost(d):''},...extra].map(o=>o.name+(o.price&&', '+o.price)));
 const scenes=[{Photo:'photo',Split:'split',Headline:'headline'}[d.opening]||'photo',...(items.length&&!priced?['list']:[]),...(extra.length||kinds.length?['range']:[]),...(quote?['quote']:[]),'offer'];
 // Five scenes need more than a few seconds. The quote and the products say more than the list.
 if(scenes.length>4&&!(Number(d.seconds)>9))scenes.splice(1,1);
 const own=d.logo==='None'?'':ownLogo(d),shown=list.length?list:['data:image/svg+xml;charset=utf-8,'+encodeURIComponent(illustration(d,1000,1000))];
 // Product photos follow the main ones, and the logo stays last.
 const shots=extra.map(o=>shotOf(d,o.name)),kept=shots.filter(Boolean),tiles=extra.length?[{name:d.item||title,price:hasPrice(d)?cost(d):'',at:0},...extra.map((o,i)=>({name:o.name,price:o.price,at:shots[i]?shown.length+kept.indexOf(shots[i]):-1}))]:kinds.length?kinds.map((x,i)=>({name:x.name,price:'',at:shown.length+i,...(x.tint?{tint:x.tint}:{})})):null;kept.push(...kinds.map(x=>x.picture));
 const pics=[...shown,...kept],cuts=pics.flatMap((src,i)=>isCut(d,src)?[i]:[]);
 return {name:l.name,drawn:!list.length,...(cuts.length?{cuts}:{}),...(quote?{quote}:{}),...seasonModel(d,l),...saleModel(d,l),...(tiles?{tiles,...(kinds.length?{kinds:true}:{}),rangeTitle:tell(d,briefOf(d)&&extra.length?shelfName(d,briefOf(d)):extra.length?'All for sale':'Choose yours'),more:tell(d,'And more')}:{}),...(own?{logo:{only:d.logo==='Only',plates:Object.fromEntries([bg,soft,accent].map(on=>[on,logoPlate(d,on)]))}}:{}),floor:mix(soft,ink,.12),format,w,h,k:{bg,ink,accent,soft,pop,onAccent,link:tint},head:l.design.head,body:l.design.body,weight:l.design.weight,caps:Boolean(l.design.caps),lh:l.name==='Poster'?1.04:1.02,
 brand:d.brand||tell(d,briefOf(d)?'Your business name':'Your brand'),item:d.item||title,who:d.who?tell(d,'For {}',d.who):'',title,eyebrow:title===d.item?(d.who?tell(d,'For {}',d.who):''):d.item,price:d.priceText??cost(d),cta:url?d.callout||(briefOf(d)?linkOf(d,briefOf(d).action):tell(d,d.pay?'Order now':'Request yours')):'',items,included:tell(d,briefOf(d)?priced?shelfName(d,briefOf(d)):'Good to know':priced?'For sale':(sectionWords[l.name]||sectionWords.Atelier)[0]),...(priced?{priced}:{}),
 duration:Number(d.seconds)||9,transition:d.transition,music:d.music==='On',scenes,
 images:[...shown,...kept,...(own?[own]:[])]}
}
function studioMovie(m,d){
 const encoded=JSON.stringify(m).replaceAll('<','\\u003c');
 const play=tell(d,'Play'),pause=tell(d,'Pause');
 return '<!doctype html><html lang='+languageOf(d)+'><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>'+esc(m.brand)+'</title><style>'+fontCss(look(d).design.fonts)+'body{margin:0;background:#111118;height:100dvh;display:grid;place-content:center;justify-items:center;gap:12px}canvas{max-height:88dvh;max-width:100vw}button{border:0;padding:12px 26px;border-radius:22px;font-size:16px;cursor:pointer}</style><canvas width="'+m.w+'" height="'+m.h+'" role="img" aria-label="'+esc(m.title)+'"></canvas><button>'+play+'</button><script>'+[drawStudio,drawMovie,loadFrames,loadFonts,...(m.music?[composeSound,soundPlayer]:[])].map(String).join(';')+';const m='+encoded+',c=document.querySelector("canvas"),b=document.querySelector("button");Promise.all([loadFrames(m),loadFonts(m)]).then(([images])=>{let running=false,base=0,start=0,id;const sound=m.music&&window.AudioContext?soundPlayer(m.name,m.duration):null;function tick(now){const at=((now-start)/1000)%m.duration;if(at<base-1)sound?.start(at);base=at;drawMovie(c,m,images,base);id=requestAnimationFrame(tick)}b.onclick=()=>{running=!running;b.textContent=running?"'+pause+'":"'+play+'";if(running){sound?.start(base);start=performance.now()-base*1000;tick(performance.now())}else{sound?.stop();cancelAnimationFrame(id)}};drawMovie(c,m,images,m.still||1.6);if(!sound&&!matchMedia("(prefers-reduced-motion: reduce)").matches)b.click()})</script></html>'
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
