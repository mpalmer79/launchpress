// Original music for promos, one short piece per design, made from plain sine waves, plucked strings and noise.
// Copied into exported HTML with toString(), so it uses nothing from outside. The same input always gives the same music.
function composeSound(style,seconds,rate){
 // Speed, key (as a MIDI note), chords (semitones above the key), melody (steps through the chord, one per half beat), and who plays.
 const s={
 Atelier:{bpm:80,key:53,chords:[[0,4,7,11],[-3,0,4,7],[5,9,12,16],[7,11,14,17]],tune:[0,2,3,1,2,3,2,1],lead:'keys',pad:.5,drums:''},
 Poster:{bpm:122,key:50,chords:[[0,4,7,10],[5,9,12,15],[0,4,7,10],[7,11,14,17]],tune:[0,-1,2,3,-1,2,0,3],lead:'string',pad:0,drums:'kch'},
 Grid:{bpm:112,key:57,chords:[[0,7,12,14],[-4,3,8,12],[-7,0,5,9],[-2,5,10,14]],tune:[0,1,2,3,2,1,3,2],lead:'bell',pad:.25,drums:'kh'},
 Nocturne:{bpm:96,key:50,chords:[[0,3,7,10],[-4,0,3,7],[3,7,10,14],[-2,2,5,9]],tune:[0,1,2,3,1,2,3,2],lead:'bell',pad:.8,drums:'kc'},
 Market:{bpm:116,key:60,chords:[[0,4,7,12],[7,11,14,19],[9,12,16,21],[5,9,12,17]],tune:[0,2,1,3,-1,2,1,3],lead:'string',pad:0,drums:'kh'},
 Fieldbook:{bpm:92,key:55,chords:[[0,4,7,12],[5,9,12,16],[-3,0,4,9],[7,11,14,19]],tune:[0,2,3,2,1,2,3,2],lead:'string',pad:.3,drums:''}
 }[style]||{bpm:96,key:55,chords:[[0,4,7,12],[5,9,12,16],[-3,0,4,9],[7,11,14,19]],tune:[0,2,3,2,1,2,3,2],lead:'keys',pad:.3,drums:''};
 const n=Math.round(seconds*rate),left=new Float32Array(n),right=new Float32Array(n),hz=m=>440*2**((m-69)/12);
 // Looking up waves in a table is many times faster than working each one out. sin() counts in turns, not radians.
 const wave=Float32Array.from({length:8193},(_,i)=>Math.sin(i/8192*Math.PI*2)),sin=x=>{x=(x-Math.floor(x))*8192;const i=x|0;return wave[i]+(wave[i+1]-wave[i])*(x-i)},fall=Float32Array.from({length:4098},(_,i)=>Math.exp(-i/256)),exp=x=>{x*=-256;if(x>=4096)return 0;const i=x|0;return fall[i]+(fall[i+1]-fall[i])*(x-i)},low1=x=>x<1?x:1;
 let seed=7;const noise=()=>{seed=(seed*16807)%2147483647;return seed/1073741823.5-1};
 // Speed bends a little so the last bar ends with the picture.
 const bars=Math.max(2,Math.round(seconds*s.bpm/240)),beat=seconds/(bars*4);
 const add=(at,length,pan,make)=>{const from=Math.round(at*rate),count=Math.min(Math.round(length*rate),n-from),a=Math.cos((pan+1)*Math.PI/4),b=Math.sin((pan+1)*Math.PI/4);for(let i=0;i<count;i++){const v=make(i/rate,i);left[from+i]+=v*a;right[from+i]+=v*b}};
 const play={
 keys:(at,m,v,pan)=>{const f=hz(m);add(at,2.4,pan,t=>v*low1(t*160)*(sin(f*t)*exp(-t*2)+.35*sin(f*2*t)*exp(-t*4)+.12*sin(f*3*t)*exp(-t*7)))},
 bell:(at,m,v,pan)=>{const f=hz(m);add(at,1.5,pan,t=>v*low1(t*300)*exp(-t*4.5)*sin(f*t+.255*exp(-t*9)*sin(f*2*t)))},
 string:(at,m,v,pan)=>{const size=Math.ceil(rate/hz(m)),rest=size-rate/hz(m),line=new Float32Array(size);let last=0;for(let i=0;i<size;i++)line[i]=last=last*.5+noise()*.5;add(at,1.7,pan,(t,i)=>{const k=i%size,out=line[k];line[k]=.995*(out*(1-rest)+line[(k+1)%size]*rest);return out*v*2.6*exp(-t*1.4)})}
 };
 const bass=(at,m,v,length)=>{const f=hz(m);add(at,length,0,t=>v*low1(t*90)*low1((length-t)*14)*(sin(f*t)+.25*sin(f*2*t))*exp(-t*1.1))};
 const pad=(at,m,v,length,pan)=>{const f=hz(m);add(at,length,pan,t=>v*low1(t*1.8)*low1((length-t)*2.2)*(sin(f*t)+.6*sin(f*1.004*t)+.22*sin(f*2.003*t)))};
 for(let bar=0;bar<bars;bar++){
 const at=bar*4*beat,end=bar===bars-1,chord=end?s.chords[0]:s.chords[bar%s.chords.length],low=s.key+chord[0]-(s.key+chord[0]>52?24:12);
 if(s.pad)chord.forEach((c,i)=>pad(at,s.key+c,.055*s.pad,Math.min(4*beat+.35,seconds-at),(i-1.5)*.4));
 // The last bar is one held chord, so the piece ends instead of stopping.
 if(end){chord.forEach((c,i)=>play[s.lead](at+i*.035,s.key+c+(s.lead==='bell'?12:0),.17,(i-1.5)*.3));bass(at,low,.3,Math.min(3*beat,seconds-at));if(s.drums)add(at,.32,0,t=>.6*exp(-t*11)*sin((48*t+7*(1-exp(-t*32)))));continue}
 s.tune.forEach((step,i)=>{if(step>=0&&(bar||i%2===0||s.drums))play[s.lead](at+i*beat/2,s.key+chord[step]+(s.lead==='bell'?12:0),i%4===0?.2:.14,i%2?.35:-.35)});
 bass(at,low,.3,beat*1.7);bass(at+2*beat,low+(bar%2?7:0),.24,beat*1.5);
 // Drums wait one bar, so the music grows with the picture.
 if(bar)for(let i=0;i<8;i++){
 const t0=at+i*beat/2;
 if(s.drums.includes('k')&&i%4===0)add(t0,.32,0,t=>.62*exp(-t*11)*sin((48*t+7*(1-exp(-t*32)))));
 if(s.drums.includes('c')&&i%4===2){let was=0;add(t0,.2,.1,t=>{const x=noise(),y=x-was*.6;was=x;return .13*y*exp(-t*22)})}
 if(s.drums.includes('h')&&i%2===1){let was=0;add(t0,.06,-.25,t=>{const x=noise(),y=x-was;was=x;return .055*y*exp(-t*70)})}
 }
 }
 // A small room, then an even level and a soft ending.
 for(const [side,times] of [[left,[.0297,.0371,.0411]],[right,[.0313,.0359,.0437]]]){
 const dry=side.slice();for(const time of times){const d=Math.round(time*rate),line=new Float32Array(d);for(let i=0;i<n;i++){const k=i%d,out=line[k];line[k]=dry[i]+out*.72;side[i]+=out*.09}}
 }
 let peak=.001;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
 for(let i=0;i<n;i++){const v=.75/peak*low1((n-i)/(rate*.7));left[i]*=v;right[i]*=v}
 return [left,right]
}
// Plays the music from any point, to the speakers and, while recording, into the video. Also copied into exported HTML.
function soundPlayer(style,seconds){
 let context,buffer,node,out;
 return {
 // True once sound is really running. Without a sound device it may never start.
 ready(){context||=new AudioContext();return Promise.race([context.resume().then(()=>context?.state==='running',()=>false),new Promise(done=>setTimeout(()=>done(false),2500))])},
 start(from,into){
 this.stop();context||=new AudioContext();context.resume().catch(()=>{});
 if(!buffer){const sides=composeSound(style,seconds,context.sampleRate);buffer=context.createBuffer(2,sides[0].length,context.sampleRate);sides.forEach((x,i)=>buffer.copyToChannel(x,i))}
 node=context.createBufferSource();node.buffer=buffer;node.connect(context.destination);out=null;
 if(into){out=context.createMediaStreamDestination();node.connect(out)}
 node.start(0,Math.min(from,seconds));return out?.stream.getAudioTracks()[0]
 },
 stop(){try{node?.stop()}catch{}node=null},
 close(){this.stop();context?.close();context=null}
 }
}
