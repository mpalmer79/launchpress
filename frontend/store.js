// Photos live in IndexedDB so they do not fill the small browser storage that holds the projects.
// In memory, backups and exports a photo is always its full data URL. Only the saved text swaps it for 'local:<id>'.
// If IndexedDB is missing or fails, photos stay inside the saved text exactly as before.
const photoIds=new Map(),localRef=/^local:[0-9a-f-]{36}$/;
const photoRow=(id,scope=store('photo'))=>scope+':'+id;
let photoBase;
function openPhotos(){
 if(typeof indexedDB==='undefined')return Promise.reject(Error('No IndexedDB'));
 return photoBase||=new Promise((resolve,reject)=>{
 const req=indexedDB.open('launchpress',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('photos');
 req.onsuccess=()=>{req.result.onversionchange=()=>{req.result.close();photoBase=null};resolve(req.result)};
 req.onerror=()=>{photoBase=null;reject(req.error)};req.onblocked=()=>{photoBase=null;reject(Error('Blocked'))}
 })
}
async function photoTx(mode,run){
 const db=await openPhotos();
 return new Promise((resolve,reject)=>{const tx=db.transaction('photos',mode),out=run(tx.objectStore('photos'));tx.oncomplete=()=>resolve(out);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Photo storage failed'))})
}
const photosOf=list=>[...new Set(list.flatMap(p=>imageKeys.map(k=>p?.[k])).filter(Boolean))];
const hasRefs=list=>photosOf(list).some(v=>localRef.test(v));
// Stores any photo that is not stored yet. A photo is only swapped out of the saved text after its write has finished.
async function keepPhotos(list){
 const fresh=photosOf(list).filter(v=>validPhoto(v)&&!photoIds.has(v)).map(url=>[url,crypto.randomUUID()]);
 if(!fresh.length)return true;
 try{await photoTx('readwrite',s=>{for(const [url,id] of fresh)s.put({url,saved:Date.now()},photoRow(id))});for(const [url,id] of fresh)photoIds.set(url,'local:'+id);return true}catch{return false}
}
// Rejects when photo storage cannot be opened, so callers never mistake that for a deleted photo.
async function findPhotos(list,scope=store('photo')){
 const refs=photosOf(list).filter(v=>localRef.test(v)),found=new Map();
 if(refs.length){
 const rows=await photoTx('readonly',s=>refs.map(ref=>s.get(photoRow(ref.slice(6),scope))));
 refs.forEach((ref,i)=>{const url=rows[i].result?.url;found.set(ref,validPhoto(url)?url:'');if(validPhoto(url)&&scope===store('photo'))photoIds.set(url,ref)})
 }
 return {list:list.map(p=>({...p,...Object.fromEntries(imageKeys.filter(k=>found.has(p[k])).map(k=>[k,found.get(p[k])]))})),missing:[...found.values()].filter(v=>!v).length}
}
// The exact text kept in browser storage.
const snapshot=(list,index)=>JSON.stringify({projects:list.map(p=>imageKeys.some(k=>photoIds.has(p[k]))?{...p,...Object.fromEntries(imageKeys.filter(k=>photoIds.has(p[k])).map(k=>[k,photoIds.get(p[k])]))}:p),active:index});
// A photo nothing points at is first marked, and removed only if it is still unused a day later. The wait covers undo and other open tabs.
async function tidyPhotos(){
 const scope=store('photo')+':',now=Date.now();
 const rows=await photoTx('readonly',s=>[s.getAllKeys(),s.getAll()]),keys=rows[0].result,values=rows[1].result;
 const used=(localStorage.getItem(store('press2'))||'')+(localStorage.getItem(store('pressRecovery'))||'')+(tabStore()?.getItem(sentenceKey())||'');
 const gone=[],marks=[];
 keys.forEach((k,i)=>{
 if(!k.startsWith(scope)||k.length!==scope.length+36)return;
 const {unused,...row}=values[i];
 if(used.includes(k.slice(scope.length))){if(unused)marks.push([row,k])}
 else if(!unused)marks.push([{...row,unused:now},k]);
 else if(unused<now-86400000)gone.push(k)
 });
 if(gone.length||marks.length)await photoTx('readwrite',s=>{gone.forEach(k=>s.delete(k));marks.forEach(m=>s.put(...m))})
}
