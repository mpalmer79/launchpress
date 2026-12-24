const cloudBox=$('cloudBox'),cloudInfo=$('cloudInfo');
let remote=null;
const summary=data=>data.projects.length+' project(s), '+data.projects.reduce((count,p)=>count+(p.sales?.length||0),0)+' order(s)';
async function api(data,method=data?'PUT':'GET'){
 const res=await fetch('/api/workspace',{method,cache:'no-store',headers:{'X-Launchpress':'1','X-Launchpress-Account':account,'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
 if(res.status===409)throw Error('A newer cloud copy exists. Back up this browser and reopen Private cloud to review it.');
 if(res.status===412)throw Error('You are signed in to a different account than this page. Reload before using cloud storage.');
 if(res.status===413)throw Error('This workspace exceeds 1.5 MB. Download a private backup instead.');
 if(res.status===401||res.redirected)throw Error('Sign in to Launchpress to use your cloud copy.');
 if(!res.ok)throw Error('Cloud storage unavailable. Check your connection and try again.');
 return res.json()
}
function checkLocal(){
 if(conflict||!revision||revision!==localStorage.getItem(store('press2'))||revision!==JSON.stringify({projects,active}))throw Error('Local changes need attention. Download a backup before refreshing.');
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
 try{checkLocal();let result=await api();if(result.data)parseProjects(result.data,false);remote=result;describe()}
 catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false}
};
$('dismissCloud').onclick=()=>cloudBox.close();
cloudBox.oncancel=e=>{if($('dismissCloud').disabled)e.preventDefault()};
$('uploadCloud').onclick=async()=>{
 try{
 checkLocal();parseProjects({projects},false);busy(true);
 const data=JSON.parse(revision);
 cloudInfo.textContent='Saving…';
 const result=await api({revision:remote.revision,data});
 remote={...result,data};localStorage.setItem(store('pressCloudVersion'),String(result.revision));describe();
 cloudInfo.textContent='Saved. '+cloudInfo.textContent
 }catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false;$('uploadCloud').disabled=true}
};
$('readCloud').onclick=()=>{
 try{
 checkLocal();
 if(!confirm('Replace the projects on this device with cloud version '+remote.revision+'? Your current projects will be kept as a recovery copy.'))return;
 const next=parseProjects(remote.data,false),index=remote.data.active;
 if(!next[index])throw Error('Invalid workspace.');
 localStorage.setItem(store('pressRecovery'),revision);
 const value=JSON.stringify({projects:next,active:index});
 localStorage.setItem(store('press2'),value);revision=value;projects=next;
 localStorage.setItem(store('pressCloudVersion'),String(remote.revision));openProject(index);describe();
 cloudInfo.textContent='Loaded. '+cloudInfo.textContent
 }catch(e){cloudInfo.textContent=e.message}
};
$('previousLocal').onclick=()=>download('launchpress-recovery.json',JSON.stringify({format:'launchpress2',projects:JSON.parse(localStorage.getItem(store('pressRecovery'))).projects}),'application/json');
$('deleteRecovery').onclick=()=>{
 if(!confirm('Permanently delete the recovery copy kept in this browser?'))return;
 localStorage.removeItem(store('pressRecovery'));$('previousLocal').hidden=$('deleteRecovery').hidden=true
};
$('deleteCloud').onclick=async()=>{
 if(!confirm('Permanently delete your cloud copy, including its customer records? Projects in this browser stay. Private product files are not affected.'))return;
 try{
 busy(true);cloudInfo.textContent='Deleting…';
 const result=await api({revision:remote.revision},'DELETE');
 remote=result;localStorage.setItem(store('pressCloudVersion'),String(result.revision));describe();
 cloudInfo.textContent='Cloud copy deleted.'
 }catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false}
};
for(const el of document.querySelectorAll('.signIn'))el.hidden=Boolean(account);
