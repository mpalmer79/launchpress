const cloudBox=$('cloudBox'),cloudInfo=$('cloudInfo');
let remote=null;
const summary=data=>data.projects.length+' page(s), '+data.projects.reduce((count,p)=>count+(p.sales?.length||0),0)+' order(s)';
async function cloudFetch(url,type,method,body){
 const res=await fetch(url,{method,cache:'no-store',headers:{'X-Launchpress':'1','X-Launchpress-Account':account,'Content-Type':type},body});
 if(res.status===409)throw Error('A newer cloud copy exists. Back up this browser and reopen Private cloud to review it.');
 if(res.status===412)throw Error('You are signed in to a different account than this page. Reload before using cloud storage.');
 if([413,429,501].includes(res.status))throw Error((await res.json().catch(()=>({}))).error||'This workspace exceeds 1.5 MB, not counting photos. Download a private backup instead.');
 if(res.status===507)throw Error('Your photo space is full, so nothing was saved. Remove some photos and save again. Photos you no longer use make room after that save, or a day later if they are new.');
 if(res.status===402)throw Error('Saving to your private account is part of the plan. Open Plan in the menu. Your pages are still in this browser.');
 if(res.status===401||res.redirected)throw Error('Sign in to Launchpress to use your cloud copy.');
 if(!res.ok)throw Object.assign(Error('Cloud storage unavailable. Check your connection and try again.'),{code:res.status});
 return res
}
const api=async(data,method=data?'PUT':'GET')=>(await cloudFetch('/api/workspace','application/json',method,data?JSON.stringify(data):undefined)).json();
// Photos stay inside projects in this browser and in backups. Only the cloud copy swaps them for 'cloud:<sha-256>' references.
const isRef=v=>typeof v==='string'&&/^(cloud|sample):/.test(v);
const photoValues=data=>[...new Set(data.projects.flatMap(p=>imageKeys.map(k=>p[k])).filter(Boolean))];
const swapPhotos=(data,swap)=>({...data,projects:data.projects.map(p=>({...p,...Object.fromEntries(imageKeys.filter(k=>p[k]).map(k=>[k,swap(p[k])]))}))});
const photoCall=(id,method,body)=>cloudFetch('/api/photos?id='+id,'image/webp',method,body);
// The first bytes say what a picture really is.
const imageType=raw=>raw.startsWith('RIFF')&&raw.slice(8,12)==='WEBP'?'webp':raw.startsWith('\xff\xd8\xff')?'jpeg':raw.startsWith('\x89PNG\r\n\x1a\n')?'png':'';
// Anything that is not a real picture, such as a hand-edited backup, returns null and stays in the JSON as before.
function photoBytes(url){
 if(!validPhoto(url))return null;
 try{const raw=atob(url.slice(url.indexOf(',')+1));return imageType(raw)?Uint8Array.from(raw,c=>c.charCodeAt(0)):null}catch{return null}
}
// Skip only photos the current cloud copy already uses. Others are sent again, which also protects them from cleanup.
async function packPhotos(data,known){
 // A sample photo comes with Launchpress, so the copy only needs its name. This also works where no photos can be stored.
 data=swapPhotos(data,v=>samplePhotos[sampleNameOf(v)]?'sample:'+sampleNameOf(v):v);
 const refs=new Map(),list=photoValues(data);
 for(const [i,url] of list.entries()){
 const bytes=photoBytes(url);if(!bytes)continue;
 const id=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join(''),ref='cloud:'+id;
 if(!known.includes(ref)){cloudInfo.textContent='Saving photo '+(i+1)+' of '+list.length+'…';await photoCall(id,'PUT',bytes)}
 refs.set(url,ref)
 }
 cloudInfo.textContent='Saving…';
 return swapPhotos(data,v=>refs.get(v)||v)
}
async function unpackPhotos(data){
 const urls=new Map(),list=photoValues(data).filter(isRef);let missing=0;
 for(const [i,ref] of list.entries()){
 cloudInfo.textContent='Loading photo '+(i+1)+' of '+list.length+'…';
 if(ref.startsWith('sample:')){const url=await samplePhoto(ref.slice(7)).catch(()=>'');urls.set(ref,url);if(!url)missing++;continue}
 try{const bytes=new Uint8Array(await (await photoCall(ref.slice(6),'GET')).arrayBuffer());urls.set(ref,'data:image/'+(imageType(String.fromCharCode(...bytes.subarray(0,12)))||'webp')+';base64,'+b64(bytes).replaceAll('\r\n',''))}
 catch(e){if(e.code!==404)throw e;urls.set(ref,'');missing++}
 }
 return {data:swapPhotos(data,v=>urls.get(v)??v),missing}
}
function checkLocal(){
 if(conflict||!revision||revision!==localStorage.getItem(store('press2'))||revision!==snapshot(projects,active))throw Error('Local changes need attention. Download a backup before refreshing.');
}
function busy(value){
 $('dismissCloud').disabled=value;
 $('uploadCloud').disabled=value||!remote||Boolean(remote.data)&&remote.revision!==Number(localStorage.getItem(store('pressCloudVersion'))||0);
 $('deleteCloud').disabled=value||!remote?.data;
 $('readCloud').disabled=value||!remote?.data
}
function describe(){
 cloudInfo.textContent=remote.data?'Cloud version '+remote.revision+' • '+new Date(remote.modified).toLocaleString()+' • '+summary(remote.data):'No cloud copy yet.';
 $('localInfo').textContent='This browser • '+summary({projects});
 $('previousLocal').hidden=$('deleteRecovery').hidden=!localStorage.getItem(store('pressRecovery'));
 busy(false);
 if($('uploadCloud').disabled)cloudInfo.textContent+=' Back up local work and load this version before saving changes from this device.'
}
$('cloudButton').onclick=async()=>{
 remote=null;cloudBox.showModal();busy(true);cloudInfo.textContent='Checking your cloud copy…';$('localInfo').textContent='';$('previousLocal').hidden=$('deleteRecovery').hidden=true;
 try{checkLocal();let result=await api();if(result.data)parseProjects(swapPhotos(result.data,v=>isRef(v)?'':v),false);remote=result;describe()}
 catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false}
};
$('dismissCloud').onclick=()=>cloudBox.close();
cloudBox.oncancel=e=>{if($('dismissCloud').disabled)e.preventDefault()};
$('uploadCloud').onclick=async()=>{
 try{
 checkLocal();parseProjects({projects},false);busy(true);
 const local=JSON.parse(JSON.stringify({projects,active}));
 let data=await packPhotos(local,remote.data?photoValues(remote.data):[]),result;
 try{result=await api({revision:remote.revision,data})}
 catch(e){
 if(e.code!==422)throw e;
 // The server lost a photo it should have had. Send them all once more.
 data=await packPhotos(local,[]);result=await api({revision:remote.revision,data})
 }
 remote={...result,data};localStorage.setItem(store('pressCloudVersion'),String(result.revision));describe();
 cloudInfo.textContent='Saved. '+cloudInfo.textContent
 }catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false;$('uploadCloud').disabled=true}
};
$('readCloud').onclick=async()=>{
 try{
 checkLocal();
 if(!confirm('Replace the projects on this device with cloud version '+remote.revision+'? Your current projects will be kept as a recovery copy.'))return;
 busy(true);
 const {data,missing}=await unpackPhotos(remote.data);
 if(missing&&!confirm(missing+' photo(s) in this cloud copy could not be found. Another device may have saved a newer version, so you can cancel and reopen Private cloud to check. Load without them?'))throw Error('Nothing was loaded. Reopen Private cloud to check for a newer version.');
 checkLocal();
 const next=parseProjects(data,false),index=data.active;
 if(!next[index])throw Error('Invalid workspace.');
 await keepPhotos(next);checkLocal();
 const value=snapshot(next,index),before=localStorage.getItem(store('pressRecovery'));
 try{localStorage.setItem(store('pressRecovery'),revision);localStorage.setItem(store('press2'),value)}
 catch{
 localStorage.removeItem(store('pressRecovery'));if(before)localStorage.setItem(store('pressRecovery'),before);
 throw Error('Not enough browser storage to load this copy and keep a recovery copy. Download a private backup, delete projects you no longer need here, then try again.')
 }
 revision=value;projects=next;
 localStorage.setItem(store('pressCloudVersion'),String(remote.revision));openProject(index);describe();
 cloudInfo.textContent='Loaded. '+cloudInfo.textContent
 }catch(e){busy(false);cloudInfo.textContent=e.message}
};
$('previousLocal').onclick=async()=>{
 try{const {list,missing}=await findPhotos(JSON.parse(localStorage.getItem(store('pressRecovery'))).projects);download('launchpress-recovery.json',JSON.stringify({format:'launchpress2',projects:list}),'application/json');if(missing)cloudInfo.textContent='Downloaded, but '+missing+' photo(s) are no longer in this browser.'}
 catch{cloudInfo.textContent='The photos in this copy could not be opened. Close other tabs, reload and try again.'}
};
$('deleteRecovery').onclick=()=>{
 if(!confirm('Permanently delete the recovery copy kept in this browser?'))return;
 localStorage.removeItem(store('pressRecovery'));$('previousLocal').hidden=$('deleteRecovery').hidden=true
};
$('deleteCloud').onclick=async()=>{
 if(!confirm('Permanently delete your cloud copy, including its customer records and photos? Projects in this browser stay. Private product files are not affected.'))return;
 try{
 busy(true);cloudInfo.textContent='Deleting…';
 const result=await api({revision:remote.revision},'DELETE');
 remote=result;localStorage.setItem(store('pressCloudVersion'),String(result.revision));describe();
 cloudInfo.textContent='Cloud copy deleted.'+(result.photosLeft?' Some photos could not be removed. A later cloud save will clear them.':'')
 }catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false}
};
for(const el of document.querySelectorAll('.signIn'))el.hidden=Boolean(account);
