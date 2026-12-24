const cloudBox=$('cloudBox'),cloudInfo=$('cloudInfo');
let remote=null;
const summary=data=>data.projects.length+' project(s), '+data.projects.reduce((count,p)=>count+(p.sales?.length||0),0)+' order(s)';
async function api(data){
 const res=await fetch('/api/workspace',{method:data?'PUT':'GET',cache:'no-store',headers:{'X-Launchpress':'1','Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
 if(res.status===409)throw Error('A newer cloud copy exists. Back up this browser and reopen Private cloud to review it.');
 if(res.status===413)throw Error('This workspace exceeds 1.5 MB. Download a private backup instead.');
 if(res.status===401||res.redirected)throw Error('Sign in to Launchpress to use your cloud copy.');
 if(!res.ok)throw Error('Cloud storage unavailable. Check your connection and try again.');
 return res.json()
}
function checkLocal(){
 if(conflict||!revision||revision!==localStorage.getItem('press2')||revision!==JSON.stringify({projects,active}))throw Error('Local changes need attention. Download a backup before refreshing.');
}
function busy(value){
 $('dismissCloud').disabled=value;
 $('uploadCloud').disabled=value||!remote||remote.revision!==Number(localStorage.getItem('pressCloudVersion')||0)&&remote.revision!==0;
 $('readCloud').disabled=value||!remote?.data
}
function describe(){
 cloudInfo.textContent=remote.revision?'Cloud version '+remote.revision+' • '+new Date(remote.modified).toLocaleString()+' • '+summary(remote.data):'No cloud copy yet.';
 $('localInfo').textContent='This browser • '+summary({projects});
 $('previousLocal').hidden=!localStorage.getItem('pressRecovery');
 busy(false);
 if($('uploadCloud').disabled)cloudInfo.textContent+=' Back up local work and load this version before saving changes from this device.'
}
$('cloudButton').onclick=async()=>{
 remote=null;cloudBox.showModal();busy(true);cloudInfo.textContent='Checking your cloud copy…';$('localInfo').textContent='';$('previousLocal').hidden=true;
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
 remote={...result,data};localStorage.setItem('pressCloudVersion',String(result.revision));describe();
 cloudInfo.textContent='Saved. '+cloudInfo.textContent
 }catch(e){cloudInfo.textContent=e.message;$('dismissCloud').disabled=false;$('uploadCloud').disabled=true}
};
$('readCloud').onclick=()=>{
 try{
 checkLocal();
 if(!confirm('Replace the projects on this device with cloud version '+remote.revision+'? Your current projects will be kept as a recovery copy.'))return;
 const next=parseProjects(remote.data,false),index=remote.data.active;
 if(!next[index])throw Error('Invalid workspace.');
 localStorage.setItem('pressRecovery',revision);
 const value=JSON.stringify({projects:next,active:index});
 localStorage.setItem('press2',value);revision=value;projects=next;
 localStorage.setItem('pressCloudVersion',String(remote.revision));openProject(index);describe();
 cloudInfo.textContent='Loaded. '+cloudInfo.textContent
 }catch(e){cloudInfo.textContent=e.message}
};
$('previousLocal').onclick=()=>download('launchpress-recovery.json',JSON.stringify({format:'launchpress2',projects:JSON.parse(localStorage.getItem('pressRecovery')).projects}),'application/json');
