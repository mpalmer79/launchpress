// The shop out in the world: drawn scenes that hold the real flyer, sign, cards and sticker.
const scenes=[['street','Street poster'],['stall','Market stall'],['parcel','Packed parcel']],serviceScenes=[['street','Street poster'],['board','Notice board']];
// Lessons and visits are not sold from a stall or packed in a box.
const scenesFor=d=>isService(d)||d.sells==='services'?serviceScenes:scenes;
function drawScene(canvas,id,d,paper,art){
 const w=canvas.width=1600,h=canvas.height=1200,c=canvas.getContext('2d'),l=look(d);
 const piece=k=>{const p=document.createElement('canvas');paper(p,k);return p};
 const rect=(x,y,a,b,fill,r)=>{c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,a,b,r);else c.rect(x,y,a,b);c.fillStyle=fill;c.fill()};
 const fade=(x0,y0,x1,y1,...stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g};
 const glow=(x,y,r,color,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+a);g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const shade=(blur,y,color)=>{c.shadowBlur=blur;c.shadowOffsetY=y;c.shadowColor=color},flat=()=>{c.shadowColor='transparent';c.shadowBlur=c.shadowOffsetY=0};
 // Puts a printed piece down, turned a little, with its shadow.
 const lay=(img,x,y,a,turn,round)=>{const b=a*img.height/img.width;c.save();c.translate(x,y);c.rotate(turn);shade(34,20,'#00000059');rect(-a/2,-b/2,a,b,'#ffffff',round?a/2:4);flat();if(round){c.beginPath();c.arc(0,0,a/2,0,7);c.clip()}c.drawImage(img,-a/2,-b/2,a,b);c.restore()};
 if(id==='street'){
 const night=mix('#0c1024',l.accent,.1),dusk=mix('#4a3f72',l.accent,.35),low=mix('#f0a27a',l.pop,.35),ground=900;
 c.fillStyle=fade(0,0,0,ground,night,dusk,low);c.fillRect(0,0,w,ground);
 // Two rows of buildings with some windows lit. The pattern is fixed, so the picture never changes by itself.
 [[mix(dusk,night,.45),330,0],[mix(night,'#000000',.15),500,7]].forEach(([color,top,seed])=>{for(let x=-30,i=seed;x<w;i++){const a=110+(i*53)%90,y=top+(i*97)%210;rect(x,y,a,ground-y,color);for(let v=y+28;v<ground-60;v+=44)for(let u=x+18;u<x+a-24;u+=34)if((u*7+v*13+i*31)%11<3)rect(u,v,14,20,seed?'#ffd9908c':'#ffd99040');x+=a+(seed?14:0)}});
 c.fillStyle=fade(0,ground,0,h,mix('#1a1d2e',l.accent,.1),'#090a12');c.fillRect(0,ground,w,h-ground);rect(0,ground,w,8,'#ffffff1f');
 // Street lamps, small with distance.
 for(const [x,s] of [[170,1],[1480,.9]]){rect(x-5*s,ground-560*s,10*s,560*s,'#0a0b14');rect(x-46*s,ground-566*s,92*s,13*s,'#0a0b14',6);glow(x,ground-540*s,250*s,'#ffd79a','99');rect(x-34*s,ground-553*s,68*s,7*s,'#fff3d6')}
 const poster=piece('flyer'),a=540,b=a*poster.height/poster.width,x=(w-a)/2,y=112;
 glow(w/2,y+b/2,820,mix(l.accent,'#ffffff',.35),'70');
 rect(x-34,y-34,a+68,b+68,'#11131d',16);rect(x-34,y-34,a+68,5,'#ffffff40');rect(w/2-150,y+b+34,60,ground-y-b-20,'#11131d');rect(w/2+90,y+b+34,60,ground-y-b-20,'#11131d');
 shade(70,0,mix(l.accent,'#ffffff',.5)+'c0');rect(x,y,a,b,'#ffffff');flat();c.drawImage(poster,x,y,a,b);
 c.fillStyle=fade(x,y,x+a,y+b,'#ffffff30','#ffffff00','#ffffff00');c.fillRect(x,y,a,b);
 // The wet street gives the poster back, broken into soft strips.
 c.save();c.beginPath();c.rect(0,ground+14,w,h);c.clip();c.globalAlpha=.42;for(let i=0;i<150;i++){const v=i*2,from=poster.height*(1-v/330);if(from<0)break;c.globalAlpha=.42*(1-i/150);c.drawImage(poster,0,Math.max(0,from-14),poster.width,14,x-6-i*.12+Math.sin(i*.21)*(1+i*.035),ground+14+v,a+12+i*.24,2.6)}c.restore();
 glow(w/2,ground+40,560,mix(l.accent,'#ffffff',.3),'38');
 return
 }
 if(id==='board'){
 const wood=mix('#9a6b41',l.accent,.08);c.fillStyle=fade(0,0,w,h,mix(l.soft,'#ffffff',.45),mix(l.soft,'#6d5a48',.18));c.fillRect(0,0,w,h);
 shade(60,30,'#0000004d');rect(70,60,1460,1080,wood,10);flat();rect(70,60,1460,10,'#ffffff30',5);rect(110,100,1380,1000,'#c99a66');
 // Cork: fixed specks, so the picture never changes by itself.
 for(let i=0;i<2600;i++){const x=112+(i*7919)%1372,y=102+(i*104729)%992;rect(x,y,2+i%4,2+i%3,i%3?'#8a5c3338':'#f0cfa24d')}
 c.fillStyle=fade(110,100,110,190,'#00000040','#00000000');c.fillRect(110,100,1380,90);glow(420,200,900,'#ffffff','38');
 const pin=(x,y,color)=>{shade(10,8,'#00000073');c.beginPath();c.arc(x,y,15,0,7);c.fillStyle=color;c.fill();flat();c.beginPath();c.arc(x-5,y-5,5,0,7);c.fillStyle='#ffffff8c';c.fill()};
 const flyer=piece('flyer');lay(flyer,520,610,610,-.02);pin(520,610-305*flyer.height/flyer.width+34,l.accent);
 // The shop's own photo or drawing, as a print with a white edge.
 const s=Math.min(art.width,art.height),print=document.createElement('canvas');print.width=440;print.height=500;const p=print.getContext('2d');p.fillStyle='#ffffff';p.fillRect(0,0,440,500);p.drawImage(art,(art.width-s)/2,(art.height-s)/2,s,s,24,24,392,392);
 lay(print,1150,390,400,.05);pin(1150,186,l.pop);
 lay(piece('card'),1080,800,430,-.04);pin(1080,700,l.pop);lay(piece('cardback'),1260,965,400,.06);pin(1262,870,l.accent);
 return
 }
 if(id==='stall'){
 const wall=mix(mix(l.soft,'#ffffff',.35),'#d8cdbf',.25),dark=mix(l.accent,'#000000',.25),wood='#b98a5c';
 c.fillStyle=fade(0,0,0,h,mix(wall,'#ffffff',.3),mix(wall,'#6d5a48',.18));c.fillRect(0,0,w,h);glow(300,240,800,'#ffffff','90');
 for(const x of [110,1450]){rect(x,150,40,820,mix(wood,'#3a2415',.3));rect(x,150,12,820,'#ffffff22')}
 // Goods: the shop's own photo or drawing, framed, with the hanging sticker and the price sign.
 rect(170,560,1260,18,mix(wood,'#ffffff',.1));
 const side=430,px=350,py=465;shade(40,24,'#00000045');rect(px-side/2-18,py-side/2-18+100,side+36,side+36,mix(wood,'#ffffff',.45),6);flat();
 const s=Math.min(art.width,art.height);c.drawImage(art,(art.width-s)/2,(art.height-s)/2,s,s,px-side/2,py-side/2+100,side,side);
 const table=850;c.fillStyle=fade(0,table,0,table+60,mix(wood,'#ffffff',.22),wood);
 lay(piece('sign'),985,table-255,720,0);rect(720,table-26,530,30,mix(wood,'#3a2415',.4),6);
 c.fillStyle=fade(0,table,0,table+56,mix(wood,'#ffffff',.25),wood);c.fillRect(60,table,1480,56);
 c.fillStyle=l.accent;c.fillRect(90,table+56,1420,h);for(let i=0;i<24;i++){const x=90+i*1420/24;c.fillStyle=fade(x,0,x+1420/24,0,'#00000030','#ffffff14','#00000030');c.fillRect(x,table+56,1420/24+1,h)}c.fillStyle=fade(0,table+56,0,table+110,'#00000059','#00000000');c.fillRect(90,table+56,1420,60);
 lay(piece('sticker'),800,table+206,230,0,true);
 // Awning last, over everything, with scalloped edges and its shadow.
 const n=14,a=(w-80)/n;c.fillStyle=fade(0,250,0,350,'#00000040','#00000000');c.fillRect(110,250,1380,100);
 for(let i=0;i<n;i++){const color=i%2?mix(l.bg,'#ffffff',contrast(l.bg,'#000000')<4?.88:.3):l.accent,t=(i-n/2)*a*.86+w/2;c.fillStyle=color;c.beginPath();c.moveTo(t,0);c.lineTo(t+a*.86,0);c.lineTo(40+(i+1)*a,215);c.lineTo(40+i*a,215);c.fill();c.fillStyle=mix(color,'#000000',.1);c.beginPath();c.moveTo(40+i*a,215);c.lineTo(40+(i+1)*a,215);c.lineTo(40+(i+1)*a,250);c.arc(40+(i+.5)*a,250,a/2,0,Math.PI);c.fill()}
 c.fillStyle=fade(0,0,0,215,'#ffffff30','#00000014');c.fillRect(0,0,w,215);rect(40,211,w-80,5,dark);
 return
 }
 const cloth=mix(l.soft,l.accent,.12);c.fillStyle=fade(0,0,w,h,mix(cloth,'#ffffff',.25),mix(cloth,'#000000',.12));c.fillRect(0,0,w,h);glow(250,120,900,'#ffffff','66');
 // The box from above: flaps, tape with the shop's color, and the sticker that closes it.
 c.save();c.translate(610,600);c.rotate(-.07);const kraft='#c79a6b';shade(80,44,'#0000006b');rect(-430,-400,860,800,kraft,8);flat();c.fillStyle=fade(-430,-400,430,400,'#ffffff3d','#00000000','#0000001f');c.fillRect(-430,-400,860,800);
 for(let i=0;i<60;i++)rect(-430,-400+i*13.4,860,1,'#7a532f12');rect(-430,-2,860,4,'#6b472a80');
 c.globalAlpha=.94;rect(-430,-64,860,128,l.accent);c.globalAlpha=1;rect(-430,-64,860,3,'#ffffff40');rect(-430,61,860,3,'#00000030');
 c.restore();lay(piece('sticker'),610,600,440,-.07,true);
 lay(piece('thanks'),1290,400,440,.09);lay(piece('cardback'),1340,985,400,.07);lay(piece('card'),1120,900,400,-.1);
 // Light from a window, to the left.
 c.save();c.globalAlpha=.1;c.translate(0,-80);c.transform(1,.25,-.5,1,300,0);for(let i=0;i<3;i++)rect(i*330,-200,290,1700,'#ffffff');c.restore()
}
async function sceneTools(d){
 const src=photoSource(d),[paper,art]=await Promise.all([printTools(d),loadPicture(src||svgUrl(illustration(d)))]);
 return (canvas,id)=>drawScene(canvas,id,d,paper,art)
}
const scenesHtml=d=>'<div class=printHead><div><h2>Out in the world</h2><p>Drawn scenes with your real designs in them. Good for a post, or to see how it could look.</p></div></div><div class=sceneGrid>'+scenesFor(d).map(([id,label])=>'<figure><canvas data-world='+id+' role=img aria-label="'+label+'"></canvas><figcaption><b>'+label+'</b><button type=button data-saveworld='+id+' aria-label="Save '+label+'">Save PNG</button></figcaption></figure>').join('')+'</div>';
$('stage').addEventListener('click',async e=>{
 const b=e.target.closest('[data-saveworld]');if(!b)return;const d=fields(),c=document.createElement('canvas');b.disabled=true;
 try{(await sceneTools(d))(c,b.dataset.saveworld);download(slug(d.brand)+'-'+b.dataset.saveworld+'.png',await png(c),'image/png')}
 catch{$('status').textContent='That could not be made. Try again, or choose another photo.'}finally{b.disabled=false}
});
