// A small photo studio. Everything happens on the seller's device: no upload, no service.
// "Lift off" finds a plain background by its color, removes it and stands the product on the shop's own color.
const cutKeys=d=>new Set(String(d.cutouts||'').split(',').filter(Boolean));
const isCut=(d,src)=>Boolean(src)&&[...cutKeys(d)].some(k=>d[k]===src);
function markCut(keys,on){const set=cutKeys(fields());for(const k of keys)on?set.add(k):set.delete(k);$('cutouts').value=[...set].join()}
// Stretches flat light, warms or cools a color cast halfway, and lifts dark photos. Returns false when there is little to gain.
function brighten(p){
 const n=p.length/4,hist=new Uint32Array(256),light=(r,g,b)=>.299*r+.587*g+.114*b;let seen=0;
 for(let i=0;i<p.length;i+=4)if(p[i+3]>200){hist[light(p[i],p[i+1],p[i+2])|0]++;seen++}
 if(seen<n*.02)return false;
 const at=q=>{let sum=0;for(let v=0;v<256;v++){sum+=hist[v];if(sum>=seen*q)return v}return 255},lo=Math.min(at(.005),26),hi=Math.max(at(.985),lo+100),mid=at(.5);
 // The brightest tenth is taken as nearly white.
 const cut=at(.9),avg=[0,0,0];let c=0;for(let i=0;i<p.length;i+=4)if(p[i+3]>200&&light(p[i],p[i+1],p[i+2])>=cut){avg[0]+=p[i];avg[1]+=p[i+1];avg[2]+=p[i+2];c++}
 // A strongly colored one is a sunset or a painted wall, not a cast, and stays.
 const grey=(avg[0]+avg[1]+avg[2])/3,tint=(Math.max(...avg)-Math.min(...avg))/Math.max(1,grey),cast=avg.map(v=>tint>.22?1:1+(grey/Math.max(v,1)-1)*.5);
 const scale=Math.min(1.7,(250-Math.min(lo,8))/(hi-lo)),base=Math.min(lo,8),level=(mid-lo)*scale/255,gamma=Math.min(1,Math.max(.68,Math.log(.5)/Math.log(Math.min(.95,Math.max(.05,level)))))*.6+.4;
 if(scale<1.06&&Math.abs(gamma-1)<.05&&cast.every(v=>Math.abs(v-1)<.02))return false;
 const curve=cast.map(k=>Uint8ClampedArray.from({length:256},(_,v)=>255*Math.pow(Math.min(1,Math.max(0,((v*k-lo)*scale+base)/255)),gamma)));
 for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)p[i+k]=curve[k][p[i+k]];
 return true
}
// Returns how solid each pixel of the product is (0 to 255) and its box, or null when the background is not plain enough to trust.
function findProduct(p,w,h){
 const n=w*h,Y=new Float32Array(n),R=new Float32Array(n),B=new Float32Array(n);
 for(let i=0;i<n;i++){const r=p[i*4],g=p[i*4+1],b=p[i*4+2],y=.299*r+.587*g+.114*b;Y[i]=y;R[i]=r-y;B[i]=b-y}
 const edge=[],depth=Math.max(2,Math.round(Math.min(w,h)*.015));for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(x<depth||y<depth||x>=w-depth||y>=h-depth)edge.push(y*w+x);
 // Light falls off across a table, so the background is a slope of color, fitted to the border twice: once to find what does not belong, once without it.
 const fit=(list,V)=>{
 const m=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];for(const i of list){const q=[1,(i%w)/w-.5,(i/w|0)/h-.5];for(let a=0;a<3;a++){for(let b=0;b<3;b++)m[a][b]+=q[a]*q[b];m[a][3]+=q[a]*V[i]}}
 for(let a=0;a<3;a++){const d=m[a][a]||1e-6;for(let b=a;b<4;b++)m[a][b]/=d;for(let r=0;r<3;r++)if(r!==a){const f=m[r][a];for(let b=a;b<4;b++)m[r][b]-=f*m[a][b]}}
 return [m[0][3],m[1][3],m[2][3]]
 };
 let model;const far=i=>{const x=(i%w)/w-.5,y=(i/w|0)/h-.5,off=(V,f)=>V[i]-f[0]-f[1]*x-f[2]*y,dy=off(Y,model[0]);return (dy<0?-dy*.55:dy*.9)+1.7*(Math.abs(off(R,model[1]))+Math.abs(off(B,model[2])))};
 let keep=edge;for(let round=0;round<4;round++){model=[Y,R,B].map(V=>fit(keep,V));const all=edge.map(far),mid=[...all].sort((a,b)=>a-b)[all.length>>1];keep=edge.filter((_,j)=>all[j]<=Math.max(8,mid*2.5))}
 if(keep.length<edge.length*.8)return null;
 const noise=keep.map(far).sort((a,b)=>a-b)[Math.floor(keep.length*.9)];if(noise>16)return null;
 const limit=Math.max(15,noise*2.2),D=new Float32Array(n);for(let i=0;i<n;i++)D[i]=far(i);
 const label=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 const spread=(ok,mark)=>{const from=head;while(head<tail){const i=queue[head++],x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&!label[j]&&ok(j)){label[j]=mark;queue[tail++]=j}}return tail-from};
 for(let i=0;i<n;i++){const x=i%w,y=i/w|0;if((!x||!y||x===w-1||y===h-1)&&D[i]<limit){label[i]=1;queue[tail++]=i}}
 spread(j=>D[j]<limit,1);
 // A cast shadow is the background, only darker, and it fades in. A product starts with a sharp edge, which stops the spread.
 const S=new Float32Array(n);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let sum=0;for(let dy=-w;dy<=w;dy+=w)for(let dx=-1;dx<2;dx++)sum+=Y[y*w+x+dy+dx];S[y*w+x]=sum/9}
 const shade=i=>{const x=i%w,y=i/w|0;if(x<4||y<4||x>w-5||y>h-5)return D[i]<limit;const at=f=>f[0]+f[1]*(x/w-.5)+f[2]*(y/h-.5),q=S[i]/Math.max(1,at(model[0]));
 return q>.3&&q<1.03&&Math.abs(R[i]-q*at(model[1]))+Math.abs(B[i]-q*at(model[2]))<Math.max(12,noise)&&Math.abs(S[i+3]-S[i-3])+Math.abs(S[i+3*w]-S[i-3*w])<Math.max(13,noise)};
 head=0;spread(shade,1);
 // Inside a handle the background shows through. It goes only when it is as plain as the border, so a white label stays.
 for(let i=0;i<n;i++)if(!label[i]&&D[i]<limit*.6){
 const from=head=tail;label[i]=3;queue[tail++]=i;const size=spread(j=>D[j]<limit*.8,3);let sum=0,square=0;for(let q=from;q<tail;q++){const v=Y[queue[q]];sum+=v;square+=v*v}
 const varies=Math.sqrt(Math.max(0,square/size-(sum/size)**2));if(size>n*.0015&&size<n*.08&&varies<Math.max(5,noise*1.1))for(let q=from;q<tail;q++)label[queue[q]]=1;
 }
 for(let i=0;i<n;i++)if(label[i]===3)label[i]=0;
 // Crumbs and specks are dropped. Separate parts of a set are kept.
 const parts=[];head=tail=0;for(let i=0;i<n;i++)if(!label[i]){const from=tail;head=tail;label[i]=2;queue[tail++]=i;spread(()=>true,2);parts.push([from,tail])}
 const most=Math.max(0,...parts.map(([a,b])=>b-a));if(most<n*.015)return null;
 const solid=new Uint8Array(n);let l=w,t=h,r=0,b=0,count=0,touch=0;
 for(const [from,to] of parts)if(to-from>most*.06)for(let q=from;q<to;q++){const i=queue[q],x=i%w,y=i/w|0;solid[i]=1;count++;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);if(!x||!y||x===w-1||y===h-1)touch++}
 if(count>n*.82||touch>(w+h)*2*.06)return null;
 // A white cup on a white table has no edge to follow. Better to say so than to cut a hole in it.
 let rim=0,sure=0;for(let y=5;y<h-5;y++)for(let x=5;x<w-5;x++){const i=y*w+x;if(solid[i])for(const s of [1,-1,w,-w])if(!solid[i+s]){const a=i-3*s,b=i+4*s;rim++;if(Math.abs(S[a]-S[b])+Math.abs(R[a]-R[b])+Math.abs(B[a]-B[b])>24)sure++}}
 if(sure<rim*.8)return null;
 // A soft edge, drawn in slightly so no rim of the old background is left.
 let soft=Float32Array.from(solid);for(let round=0;round<2;round++){const next=new Float32Array(n);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let sum=0,c=0;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const a=x+dx,b=y+dy;if(a>=0&&b>=0&&a<w&&b<h){sum+=soft[b*w+a];c++}}next[y*w+x]=sum/c}soft=next}
 const alpha=new Uint8Array(n);for(let i=0;i<n;i++){const v=Math.min(1,Math.max(0,(soft[i]-.5)/.45));alpha[i]=255*v*v*(3-2*v)}
 return {alpha,box:[l,t,r-l+1,b-t+1]}
}
const pixels=async(src,most)=>{const img=await loadPicture(src),s=Math.min(1,most/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*s));c.height=Math.max(1,Math.round(img.naturalHeight*s));const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,c.width,c.height);return {c,x,data:x.getImageData(0,0,c.width,c.height)}};
async function brightPhoto(src,small){
 const {c,x,data}=await pixels(src,1440),clear=data.data.some((v,i)=>i%4===3&&v<250);if(!brighten(data.data))return '';
 x.putImageData(data,0,0);if(clear)return packClear(c,small);
 return compressPhoto(await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error()),'image/png')),...(small?[[[720,.82],[600,.72],[480,.62],[360,.55]],130000]:[]))
}
// Keeps clear areas. Safari returns PNG here, which is larger, so it may need a smaller size.
function packClear(from,small){
 const c=document.createElement('canvas');for(const [size,q] of small?[[640,.84],[520,.78],[420,.7],[320,.65],[240,.6]]:[[1000,.88],[860,.82],[720,.76],[560,.7],[440,.65]]){
 c.width=c.height=size;c.getContext('2d').drawImage(from,0,0,size,size);const url=c.toDataURL('image/webp',q);if(validPhoto(url)&&url.length<(small?130000:360000))return url
 }
 throw Error()
}
async function liftOff(src,small){
 const {c,x,data}=await pixels(src,1000),found=findProduct(data.data,c.width,c.height);if(!found)return '';
 const [l,t,bw,bh]=found.box;for(let i=0;i<found.alpha.length;i++)data.data[i*4+3]=found.alpha[i];x.putImageData(data,0,0);
 // Every product stands the same size on the same line, with a soft shadow under it.
 const out=document.createElement('canvas'),o=out.getContext('2d'),s=Math.min(780/bw,760/bh),dw=bw*s,dh=bh*s,floor=500+dh/2;out.width=out.height=1000;
 o.save();o.translate(500,floor-6);o.scale(1,.11);const g=o.createRadialGradient(0,0,0,0,0,dw*.56);g.addColorStop(0,'#00000073');g.addColorStop(.6,'#0000003d');g.addColorStop(1,'#00000000');o.fillStyle=g;o.fillRect(-dw,-dw,dw*2,dw*2);o.restore();
 o.drawImage(c,l,t,bw,bh,500-dw/2,floor-dh,dw,dh);return packClear(out,small)
}
async function retouch(key,how,button){
 const at=active,src=$(key).value,small=shotKeys.includes(key);if(!validPhoto(src))return;button.disabled=true;
 try{
 const url=await (how==='lift'?liftOff:brightPhoto)(src,small);if(active!==at||$(key).value!==src)return;
 if(!url){$('status').textContent=how==='lift'?'The background is not plain enough. Try a photo on a plain table or wall, with space around the product.':'This photo already has good light.';return}
 await keepPhotos([{[key]:url}]);if(active!==at||$(key).value!==src)return;
 if(how==='lift')markCut([key],true);setField(key,url);paintRetouch(fields());$('status').textContent=how==='lift'?'Your product now stands on your shop’s color. Undo brings the old photo back.':'Light and color improved. Undo brings the old photo back.'
 }catch{$('status').textContent='This photo could not be changed.'}finally{button.disabled=false}
}
const mainPhotoKey=d=>d.media==='custom'?photoKeys.find(k=>d[k]&&d[k]===photoSource(d)):'';
for(const [id,how] of [['photoLight','light'],['photoLift','lift']])$(id).onclick=()=>{const key=mainPhotoKey(fields());if(key)retouch(key,how,$(id))};
function paintRetouch(d){const key=mainPhotoKey(d);$('photoStudio').hidden=!key||!d.template;$('photoLift').hidden=!key||cutKeys(d).has(key)}
