// Things to print, in the shop's design: flyer, price sign, business card, thank you card and sticker. Also the QR code and the PDF.
// A QR code for a link, as rows of true (dark) and false. Byte mode, medium error correction, versions 1 to 20.
function qrCode(text){
 const data=[...new TextEncoder().encode(text)],perBlock=[10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26],blockCount=[1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16];
 const raw=v=>{let n=(16*v+128)*v+64;if(v>1){const a=Math.floor(v/7)+2;n-=(25*a-10)*a-55;if(v>6)n-=36}return Math.floor(n/8)};
 const room=v=>raw(v)-perBlock[v-1]*blockCount[v-1];
 let v=1;while(v<=20&&room(v)*8<data.length*8+4+(v<10?8:16))v++;
 if(v>20)return null;
 // Data bits, padding, then error correction for each block.
 const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>>i&1)};
 put(4,4);put(data.length,v<10?8:16);data.forEach(b=>put(b,8));put(0,Math.min(4,room(v)*8-bits.length));while(bits.length%8)bits.push(0);
 const words=[];for(let i=0;i<bits.length;i+=8)words.push(parseInt(bits.slice(i,i+8).join(''),2));
 for(let p=236;words.length<room(v);p^=236^17)words.push(p);
 const times=(a,b)=>{let z=0;for(let i=7;i>=0;i--){z=z<<1^(z>>>7)*285;z^=(b>>>i&1)*a}return z};
 const ecc=perBlock[v-1],gen=Array(ecc).fill(0);gen[ecc-1]=1;
 for(let i=0,root=1;i<ecc;i++){for(let j=0;j<ecc;j++){gen[j]=times(gen[j],root);if(j+1<ecc)gen[j]^=gen[j+1]}root=times(root,2)}
 const blocks=blockCount[v-1],total=raw(v),short=blocks-total%blocks,size=Math.floor(total/blocks)-ecc,parts=[];
 for(let i=0,at=0;i<blocks;i++){
 const part=words.slice(at,at+=size+(i<short?0:1)),rest=Array(ecc).fill(0);
 for(const b of part){const f=b^rest.shift();rest.push(0);gen.forEach((g,j)=>rest[j]^=times(g,f))}
 parts.push([part,rest])
 }
 const stream=[];for(let i=0;i<=size;i++)for(const [part] of parts)if(i<part.length)stream.push(part[i]);
 for(let i=0;i<ecc;i++)for(const [,rest] of parts)stream.push(rest[i]);
 // The grid: finders, timing, alignment, version, then the data in a zigzag.
 const n=v*4+17,grid=Array.from({length:n},()=>Array(n).fill(false)),fixed=Array.from({length:n},()=>Array(n).fill(false));
 const set=(x,y,on)=>{if(x>=0&&y>=0&&x<n&&y<n){grid[y][x]=Boolean(on);fixed[y][x]=true}};
 for(let i=0;i<n;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const r=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,r!==2&&r!==4)}
 if(v>1){
 const count=Math.floor(v/7)+2,step=Math.ceil((v*4+4)/(count*2-2))*2,at=[6];for(let p=n-7;at.length<count;p-=step)at.splice(1,0,p);
 at.forEach((x,i)=>at.forEach((y,j)=>{if(i===0&&j===0||i===0&&j===count-1||i===count-1&&j===0)return;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++)set(x+a,y+b,Math.max(Math.abs(a),Math.abs(b))!==1)}))
 }
 if(v>6){let r=v;for(let i=0;i<12;i++)r=r<<1^(r>>>11)*0x1f25;const b=v<<12|r;for(let i=0;i<18;i++){const a=n-11+i%3,c=Math.floor(i/3);set(a,c,b>>>i&1);set(c,a,b>>>i&1)}}
 const format=mask=>{
 let r=mask;for(let i=0;i<10;i++)r=r<<1^(r>>>9)*0x537;const b=(mask<<10|r)^0x5412,bit=i=>b>>>i&1;
 for(let i=0;i<6;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));
 for(let i=0;i<8;i++)set(n-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,n-15+i,bit(i));set(8,n-8,true)
 };
 format(0);
 let k=0;for(let right=n-1;right>0;right-=2){if(right===6)right=5;for(let s=0;s<n;s++)for(let j=0;j<2;j++){const x=right-j,y=(right+1&2)===0?n-1-s:s;if(!fixed[y][x]&&k<stream.length*8){grid[y][x]=Boolean(stream[k>>>3]>>>7-(k&7)&1);k++}}}
 const masks=[(x,y)=>(x+y)%2,(x,y)=>y%2,x=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
 const flip=i=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fixed[y][x]&&masks[i](x,y)===0)grid[y][x]=!grid[y][x]};
 // Lower scores scan more easily: few long runs, solid squares, false finders, and an even balance.
 const score=()=>{
 let s=0,dark=0;
 for(const get of [(i,j)=>grid[i][j],(i,j)=>grid[j][i]])for(let i=0;i<n;i++){
 let run=0,last=null,row='';for(let j=0;j<n;j++){const c=get(i,j);row+=c?1:0;if(c===last)run++;else{run=1;last=c}if(run===5)s+=3;else if(run>5)s++}
 for(const p of ['10111010000','00001011101'])for(let at=row.indexOf(p);at>=0;at=row.indexOf(p,at+1))s+=40
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const c=grid[y][x];if(c)dark++;if(x&&y&&c===grid[y-1][x]&&c===grid[y][x-1]&&c===grid[y-1][x-1])s+=3}
 return s+Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10
 };
 let best=0,low=Infinity;for(let i=0;i<8;i++){flip(i);format(i);const s=score();if(s<low){low=s;best=i}flip(i)}
 flip(best);format(best);return grid
}
// Name, label, size in pixels at 300 dots per inch, and size in millimetres.
const prints=[['flyer','Flyer','A5',1748,2480,148,210],['sign','Price sign','A5, sideways',2480,1748,210,148],['card','Business card, front','89 × 51 mm',1050,600,88.9,50.8],['cardback','Business card, back','89 × 51 mm',1050,600,88.9,50.8],['thanks','Thank you card','A6',1240,1748,105,148],['sticker','Sticker','50 mm round',600,600,50,50],['menu','Price list','A5',1748,2480,148,210]];
// A price list needs more than one thing to list.
// Papers for one order. They hold customer details, so they only come from the Orders tab.
const papers=[['receipt','Receipt','A5',1748,2480,148,210],['slip','Packing slip','A5',1748,2480,148,210]];
const sheet=id=>[...prints,...papers].find(p=>p[0]===id);
const printsFor=d=>prints.filter(p=>p[0]!=='menu'||offers(d).length);
function drawPrint(canvas,id,d,m,images,mark,order){
 const [,,,w,h]=sheet(id),l=look(d),c=canvas.getContext('2d'),u=Math.min(w,h)/1080,site=siteLink(d),url=site||link(d),code=url&&qrCode(url),contact=siteText(d)||d.email,pad=80*u;
 canvas.width=w;canvas.height=h;
 const font=(size,head,weight)=>{c.font=(head?l.design.weight:weight||600)+' '+size+'px "'+(head?l.design.head:l.design.body)+'", sans-serif';if('letterSpacing' in c)c.letterSpacing='0px'};
 const caps=s=>l.design.caps?s.toUpperCase():s,t=(...x)=>tell(d,...x),name=d.brand||t('Your shop'),ask=t(site?(link(d)?'Scan to shop':'Scan to see more'):d.pay?'Scan to order':'Scan to email us');
 // Shrinks and wraps text to fit its box, then draws it from the top, or centered in the box when mid is set.
 const text=(s,x,y,bw,bh,o={})=>{
 if(!s)return 0;s=o.head?caps(s):s;
 for(let size=o.size;;size*=.95){
 font(size,o.head,o.weight);const lines=[];let row='',wide=false;
 for(const word of s.split(/\s+/)){if(c.measureText(word).width>bw)wide=true;if(row&&c.measureText(row+' '+word).width>bw){lines.push(row);row=word}else row=row?row+' '+word:word}
 lines.push(row);const step=size*(o.head?1.06:1.3),tall=lines.length*step;
 if((wide||tall>bh||lines.length>(o.max||9))&&size>o.size*.12)continue;
 c.fillStyle=o.color||l.ink;c.textBaseline='middle';c.textAlign=o.center?'center':o.right?'right':'left';
 const top=o.mid?y+(bh-tall)/2:y;lines.forEach((line,i)=>c.fillText(line,o.center?x+bw/2:o.right?x+bw:x,top+step*(i+.5),bw));return tall
 }
 };
 const box=(x,y,bw,bh,r,fill)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,bw,bh,r);else c.rect(x,y,bw,bh);c.fillStyle=fill;c.fill()};
 // Black on white with a clear edge, whatever the design, so every phone can read it.
 const qr=(x,y,size)=>{if(!code)return;box(x,y,size,size,size*.05,'#ffffff');const n=code.length+8,s=Math.floor(size/n),off=(size-s*code.length)/2;c.fillStyle='#000000';code.forEach((row,j)=>row.forEach((on,i)=>{if(on)c.fillRect(Math.round(x+off)+i*s,Math.round(y+off)+j*s,s,s)}))};
 // The logo inside a box, on a plate where it would be hard to see. With 'Only' it already holds the name.
 const only=d.logo==='Only',logo=(x,y,bw,bh,on,left)=>{
 const plate=logoPlate(d,on),edge=plate?Math.min(bw,bh)*.09:0,s=Math.min((bw-edge*2)/mark.width,(bh-edge*2)/mark.height),a=mark.width*s,b=mark.height*s,px=left?x+edge:x+(bw-a)/2,py=y+(bh-b)/2;
 if(plate)box(px-edge,py-edge,a+edge*2,b+edge*2,edge*.8,plate);c.drawImage(mark,px,py,a,b);return a+edge*2
 };
 const fill=color=>{c.fillStyle=color;c.fillRect(0,0,w,h)};
 if(id==='flyer'){
 const strip=430,part=document.createElement('canvas');part.width=w;part.height=h-strip;
 drawStudio(part,{...m,w,h:h-strip,cta:''},images,'photo');c.drawImage(part,0,0);c.fillStyle=l.ink;c.fillRect(0,h-strip,w,strip);
 const right=code?strip-80:0;text(code?ask:name,110,h-strip+70,w-260-right,130,{head:true,size:120,color:l.bg,max:1});
 text(code?(contact||name):(contact||''),110,h-strip+225,w-260-right,130,{size:52,weight:400,color:l.bg,max:2});if(code)qr(w-right-60,h-strip+40,right)
 }
 if(id==='sign'){
 fill(l.accent);const q=code?560:0;const used=logo(pad*1.4,pad*1.3,only?w-pad*2.8:420,190,l.accent,true)+40;if(!only)text(name,pad*1.4+used,pad*1.3,w-pad*3-used,190,{head:true,size:92,color:l.onAccent,mid:true,max:1});
 text(d.item||t('Your offer'),pad*1.4,430,w-pad*2.8,470,{head:true,size:230,color:l.onAccent,mid:true,max:2});const s=saleOf(d),py=h-pad*1.4-600,pw=w-pad*2.8-(q?q+60:0);
 text(cost(d),pad*1.4,py+(s?130:0),pw,s?s.until?370:470:600,{head:true,size:d.price===''?210:430,color:l.onAccent,mid:true,max:2});
 // Lists and stickers outlive a sale and keep the normal price. The sign shows both, and until when.
 if(s){text(s.was,pad*1.4,py,pw,130,{size:96,color:l.onAccent,mid:true,max:1});c.fillStyle=l.onAccent;c.fillRect(pad*1.4-8,py+62,Math.min(pw,c.measureText(s.was).width)+16,9);text(s.until,pad*1.4,py+505,pw,95,{size:66,color:l.onAccent,mid:true,max:1})}
 if(code){qr(w-pad*1.4-q,h-pad*1.4-q-60,q);text(ask,w-pad*1.4-q,h-pad*1.4-50,q,64,{size:46,color:l.onAccent,center:true,max:1})}
 }
 if(id==='card'){fill(l.bg);logo(only?130:w/2-300,only?110:95,only?w-260:600,only?h-220:220,l.bg);if(!only)text(name,90,345,w-180,130,{head:true,size:92,center:true,mid:true,max:2})}
 if(id==='cardback'){
 fill(l.accent);const q=code?330:0,bw=w-150-(q?q+50:0);text(d.item||t('Your offer'),75,80,bw,230,{head:true,size:78,color:l.onAccent,max:3});
 text([d.aboutName,contact].filter(Boolean).join(' • ')||name,75,h-200,bw,120,{size:34,color:l.onAccent,max:2,mid:true});if(code){qr(w-75-q,85,q);text(ask,w-75-q,430,q,50,{size:32,color:l.onAccent,center:true,max:1})}
 }
 if(id==='thanks'){
 fill(l.soft);logo(w/2-400,190,800,460,l.soft);text(order?t('Thank you, {}',order.name.split(/\s+/)[0]):t('Thank you'),100,740,w-200,330,{head:true,size:250,center:true,mid:true,max:2});
 text(t('for choosing {}.',name),150,1100,w-300,180,{size:58,weight:400,center:true,max:2});if(d.aboutName)text(d.aboutName,150,1330,w-300,100,{head:true,size:80,center:true,max:1});
 if(contact)text(contact,150,h-210,w-300,70,{size:40,center:true,max:1})
 }
 if(id==='receipt'||id==='slip'){
 const side=150,wide=w-side*2,paid=id==='receipt',amount=languageOf(d)==='en'?cash(order.cents/100,orderCurrency(order)):priceText(d,order.cents/100,orderCurrency(order)),when=orderTime(order),rule=y=>{c.fillStyle=mix('#ffffff',l.ink,.2);c.fillRect(side,y,wide,3)};
 fill('#ffffff');c.fillStyle=l.accent;c.fillRect(0,0,w,430);const used=only?0:logo(side,130,300,170,l.accent,true)+36;if(only)logo(side,120,wide,190,l.accent,true);else text(name,side+used,130,wide-used,170,{head:true,size:96,color:l.onAccent,mid:true,max:1});
 text(t(paid?'Receipt':'Packing slip'),side,520,wide,190,{head:true,size:170,color:readable('#ffffff',l.accent,l.ink),max:1});
 const rows=[[languageOf(d)==='en'?'Order':t('Order no.'),order.ref],[t('Date'),when?when.toLocaleDateString(languageOf(d)==='en'?undefined:localeOf(d),{year:'numeric',month:'long',day:'numeric'}):order.date],[t('For'),order.name],...(paid?[[t('Email'),order.email]]:[])];
 rows.forEach(([k,v],i)=>{const y=800+i*100;text(k,side,y,300,80,{size:46,weight:400,mid:true,max:1,color:'#444444'});text(v,side+320,y,wide-320,80,{size:50,mid:true,max:1,color:'#111111'})});
 const top=800+rows.length*100+60;rule(top);
 if(paid){text(order.item,side,top+40,wide-520,260,{size:62,mid:true,max:6,color:'#111111'});text(amount,side+wide-480,top+40,480,260,{size:62,right:true,mid:true,max:1,color:'#111111'});rule(top+340);text(t('Total paid'),side,top+380,700,130,{size:62,mid:true,max:1,color:'#111111'});text(amount,side+wide-700,top+380,700,130,{size:92,right:true,mid:true,max:1,color:'#111111'})}
 else{c.strokeStyle='#111111';c.lineWidth=6;c.strokeRect(side+6,top+120,90,90);text(order.item,side+150,top+40,wide-150,260,{size:62,mid:true,max:6,color:'#111111'});rule(top+340)}
 text(paid?(d.policy?t('Refunds: {}',d.policy):''):d.email?t('Something missing or damaged? Write to {} and say your order number.',d.email):t('Something missing or damaged? Tell us your order number and we will help.'),side,top+590,wide,h-top-590-330,{size:44,weight:400,max:8,color:'#333333'});
 rule(h-270);text(d.aboutName?t('Thank you from {}',d.aboutName):t('Thank you'),side,h-230,wide,80,{size:50,mid:true,max:1,color:'#111111'});if(contact)text(contact,side,h-150,wide,60,{size:40,weight:400,max:1,color:'#444444'})
 }
 if(id==='menu'){
 const rows=[{name:d.item||t('Your offer'),price:d.price===''?t('Ask'):cost(noSale(d))},...offers(d)],foot=code?470:150,side=150,wide=w-side*2;
 fill(l.bg);c.fillStyle=l.accent;c.fillRect(0,0,w,560);
 const used=only?0:logo(side,100,300,150,l.accent,true)+36;if(only)logo(side,90,wide,170,l.accent,true);else text(name,side+used,100,wide-used,150,{head:true,size:84,color:l.onAccent,mid:true,max:1});
 text(t('Price list'),side,300,wide,200,{head:true,size:190,color:l.onAccent,mid:true,max:1});
 const top=620,room=h-foot-top,step=Math.min(400,room/rows.length);
 rows.forEach((o,i)=>{
 const y=top+i*step,most=o.price?wide*.36:0;if(i){c.fillStyle=mix(l.bg,l.ink,.2);c.fillRect(side,y,wide,3)}
 text(o.name,side,y+step*.12,wide-(most?most+50:0),step*.76,{head:true,size:Math.min(150,step*.46),mid:true,max:2});text(o.price,side+wide-most,y+step*.12,most,step*.76,{size:Math.min(104,step*.36),right:true,mid:true,max:2})
 });
 if(code){const q=330,y=h-q-90;qr(w-side-q,y,q);// The checkout link sells the first product only, so the label says which.
 text(d.pay&&!site?(d.item?t('Scan to order {}',languageOf(d)==='de'?d.item:lowerFirst(d.item)):t('Scan to order')):ask,side,y+20,wide-q-60,190,{head:true,size:88,mid:true,max:2});text(contact||name,side,y+225,wide-q-60,90,{size:48,weight:400,max:1})}
 }
 if(id==='sticker'){
 c.clearRect(0,0,w,h);c.fillStyle='#ffffff';c.fillRect(0,0,w,h);c.beginPath();c.arc(300,300,300,0,7);c.fillStyle=l.accent;c.fill();c.beginPath();c.arc(300,300,278,0,7);c.lineWidth=5;c.strokeStyle=l.onAccent;c.stroke();
 logo(only?95:150,only?140:85,only?410:300,only?290:216,l.accent);if(!only)text(name,105,325,390,130,{head:true,size:80,color:l.onAccent,center:true,mid:true,max:2});if(d.price!=='')text(cost(noSale(d)),170,462,260,50,{size:32,color:l.onAccent,center:true,max:1})
 }
}
// A small PDF writer: one full-page picture per page, at its true size on paper.
function pdf(pages){
 const encode=s=>Uint8Array.from(s,ch=>ch.charCodeAt(0)),parts=[],at=[];let size=0;const add=x=>{const b=typeof x==='string'?encode(x):x;parts.push(b);size+=b.length},object=(n,...body)=>{at[n]=size;add(n+' 0 obj\n');body.forEach(add);add('\nendobj\n')};
 add('%PDF-1.4\n');object(1,'<</Type/Catalog/Pages 2 0 R>>');object(2,'<</Type/Pages/Count '+pages.length+'/Kids['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+']>>');
 pages.forEach(({jpeg,w,h,mmw,mmh,edge=0},i)=>{
 const n=3+i*3,pw=(mmw/25.4*72).toFixed(2),ph=(mmh/25.4*72).toFixed(2),cut=edge/25.4*72,draw='q '+pw+' 0 0 '+ph+' 0 0 cm /P Do Q';
 object(n,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+pw+' '+ph+']'+(edge?'/BleedBox[0 0 '+pw+' '+ph+']/TrimBox['+[cut,cut,pw-cut,ph-cut].map(v=>v.toFixed(2)).join(' ')+']':'')+'/Resources<</XObject<</P '+(n+1)+' 0 R>>>>/Contents '+(n+2)+' 0 R>>');
 object(n+1,'<</Type/XObject/Subtype/Image/Width '+w+'/Height '+h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpeg.length+'>>\nstream\n',jpeg,'\nendstream');
 object(n+2,'<</Length '+draw.length+'>>\nstream\n'+draw+'\nendstream')
 });
 const start=size,count=3+pages.length*3;add('xref\n0 '+count+'\n0000000000 65535 f \n');for(let i=1;i<count;i++)add(String(at[i]).padStart(10,'0')+' 00000 n \n');
 add('trailer\n<</Size '+count+'/Root 1 0 R>>\nstartxref\n'+start+'\n%%EOF');
 const out=new Uint8Array(size);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out
}
async function printTools(d,order){const m=adModel(d,1),[images,mark]=await Promise.all([readyModel(m),loadPicture(logoSrc(d,600))]);return (canvas,id)=>drawPrint(canvas,id,d,m,images,mark,order)}
// Print shops trim a stack at once and need color past the cut line. An eighth of an inch suits both 3 mm and US shops.
const bleed=38;let forShop=false;
function withBleed(c,id,d){
 const out=document.createElement('canvas'),x=out.getContext('2d'),{width:w,height:h}=c;out.width=w+bleed*2;out.height=h+bleed*2;
 // The sticker is cut as a circle, so its color runs on. Everything else carries its outermost line of color outward, so nothing near the edge shows twice.
 if(id==='sticker'){x.fillStyle=look(d).accent;x.fillRect(0,0,out.width,out.height);x.beginPath();x.arc(out.width/2,out.height/2,w/2-1,0,7);x.clip();x.drawImage(c,bleed,bleed);return out}
 x.imageSmoothingEnabled=false;const part=size=>[[0,1,0,bleed],[0,size,bleed,size],[size-1,1,bleed+size,bleed]];
 for(const [sx,sw,dx,dw] of part(w))for(const [sy,sh,dy,dh] of part(h))x.drawImage(c,sx,sy,sw,sh,dx,dy,dw,dh);
 return out
}
async function printPdf(d,ids,shop=false,order){
 const draw=await printTools(d,order),pages=[];
 for(const id of ids){let c=document.createElement('canvas'),[,,,,,mmw,mmh]=sheet(id),edge=shop?bleed/300*25.4:0;draw(c,id);if(shop)c=withBleed(c,id,d);pages.push({jpeg:new Uint8Array(await (await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('No image')),'image/jpeg',.94))).arrayBuffer()),w:c.width,h:c.height,mmw:mmw+edge*2,mmh:mmh+edge*2,edge})}
 return pdf(pages)
}
const printHtml=d=>'<div class=printHead><div><h2>To print</h2><p>'+(siteLink(d)||link(d)?'The code opens your '+(siteLink(d)?'page':d.pay?'checkout page':'email address')+'. Scan it with your phone before you print a stack.':'Add a checkout link or email and a scannable code appears on these.')+'</p></div><label class=shop><input type=checkbox id=forShop'+(forShop?' checked':'')+'><span>For a print shop</span><small>Adds color past the cut line</small></label><button type=button data-print=all>Save all as PDF</button></div><div class=printGrid>'+printsFor(d).map(([id,label,size])=>'<figure class=p-'+id+'><div><canvas data-paper='+id+' role=img aria-label="'+label+'"></canvas></div><figcaption><b>'+label+'<small>'+size+'</small></b><button type=button data-print='+id+' aria-label="Save '+label+' as PDF">Save PDF</button></figcaption></figure>').join('')+'</div>';
$('stage').addEventListener('change',e=>{if(e.target.id==='forShop')forShop=e.target.checked});
$('stage').addEventListener('click',async e=>{
 const b=e.target.closest('[data-print]');if(!b)return;
 const d=fields(),id=b.dataset.print;b.disabled=true;
 try{download(slug(d.brand)+'-'+(id==='all'?'print':id)+(forShop?'-shop':'')+'.pdf',await printPdf(d,id==='all'?printsFor(d).map(p=>p[0]):[id],forShop),'application/pdf')}
 catch{$('status').textContent='That could not be made. Try again, or choose another photo.'}finally{b.disabled=false}
});
