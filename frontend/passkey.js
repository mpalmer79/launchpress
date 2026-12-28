// The account window on a site of your own. On OpenAI Sites, which signs people in by itself, none of this shows.
const ownSignIn=document.querySelector('meta[name=signin]')?.content==='passkey';
const packKey=data=>b64(new Uint8Array(data)).replaceAll('\r\n','').replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const openKey=text=>Uint8Array.from(atob(text.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
async function accountCall(action,more={}){
 let res;try{res=await fetch('/api/account',{method:'POST',cache:'no-store',headers:{'X-Launchpress':'1','X-Launchpress-Account':account,'Content-Type':'application/json'},body:JSON.stringify({do:action,...more})})}catch{throw Error('No connection. Try again.')}
 const body=await res.json().catch(()=>({}));if(!res.ok)throw Object.assign(Error(body.error||'That did not work. Try again.'),{code:body.code});
 return body
}
async function makeKey(kind){
 const {challenge,site,user,known}=await accountCall('start',{kind}),name='Launchpress account, '+new Date().toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
 const made=await navigator.credentials.create({publicKey:{challenge:openKey(challenge),rp:site,user:{id:openKey(user),name,displayName:name},pubKeyCredParams:[-7,-257].map(alg=>({type:'public-key',alg})),authenticatorSelection:{residentKey:'required',requireResidentKey:true,userVerification:'required'},excludeCredentials:known.map(id=>({type:'public-key',id:openKey(id)})),attestation:'none',timeout:240000}}),r=made.response;
 if(!r.getPublicKey?.())throw Error('This browser cannot make a passkey. Update it, or try another one.');
 return accountCall(kind,{id:packKey(made.rawId),client:packKey(r.clientDataJSON),data:packKey(r.getAuthenticatorData()),key:packKey(r.getPublicKey()),alg:r.getPublicKeyAlgorithm()})
}
async function useKey(){
 const {challenge,site}=await accountCall('start',{kind:'enter'}),got=await navigator.credentials.get({publicKey:{challenge:openKey(challenge),rpId:site.id,allowCredentials:[],userVerification:'required',timeout:240000}}),r=got.response;
 return accountCall('enter',{id:packKey(got.rawId),client:packKey(r.clientDataJSON),data:packKey(r.authenticatorData),signature:packKey(r.signature)})
}
// Risky changes need a recent sign-in. The person confirms with the same passkey, then the change goes ahead.
async function sure(task){
 try{return await task()}catch(e){
 if(e.code!=='again')throw e;
 $('accountInfo').textContent='Confirm that it is you.';const {same}=await useKey();if(!same){location.reload();throw Error('That passkey opens another account.')}
 return task()
 }
}
// Nobody can open a deleted account again, so its pages and customers must not stay behind on this device.
async function clearDevice(){
 for(const k of ['press2','press1','pressRecovery','pressCloudVersion','pressLaunch'])localStorage.removeItem(store(k));dropSentence();
 const scope=store('photo')+':';try{await photoTx('readwrite',s=>{s.delete(IDBKeyRange.bound(scope,scope+'\uffff'))})}catch{}
}
let accountCodes=[],afterCodes=()=>{};
const accountPart=name=>{for(const id of ['accountOut','accountCodes','accountIn'])$(id).hidden=id!==name};
function showCodes(list,then){accountCodes=list;afterCodes=then;$('codeList').innerHTML=list.map(c=>'<li>'+esc(c)+'</li>').join('');$('codeKept').checked=false;$('codeDone').disabled=true;$('accountInfo').textContent='';accountPart('accountCodes');setTimeout(()=>$('codeSave').focus())}
async function showAccount(note=''){
 const {passkeys,codes}=await accountCall('me'),day=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
 $('accountNote').textContent=note;$('accountNote').hidden=!note;
 $('passList').innerHTML=passkeys.map(k=>'<li><span>Added '+esc(day(k.created))+'<br><small>Last used '+esc(day(k.used))+'</small></span>'+(passkeys.length>1?'<button type=button data-passkey="'+esc(k.id)+'" aria-label="Remove the passkey added '+esc(day(k.created))+'">Remove</button>':'')+'</li>').join('');
 $('codesLeft').textContent=codes?codes+(codes===1?' code':' codes')+' left. New codes replace the old ones.':'You have none left. Make new ones, so a lost device does not lock you out.';accountPart('accountIn')
}
// One thing at a time, with a plain message when it does not work or the person changes their mind.
async function accountTask(task){
 const box=$('accountBox'),buttons=[...box.querySelectorAll('button')].filter(b=>!b.disabled);for(const b of buttons)b.disabled=true;$('accountInfo').textContent='';
 try{await task()}catch(e){$('accountInfo').textContent=e.name==='NotAllowedError'||e.name==='AbortError'?'Nothing was changed. Try again when you are ready.':e.name==='InvalidStateError'?'This device already has a passkey for your account.':e.name==='SecurityError'||e.name==='NotSupportedError'?'This browser cannot use passkeys here. Try another one.':e.message}
 finally{for(const b of buttons)b.disabled=b.id==='codeDone'&&!$('codeKept').checked}
}
function openAccount(note=''){
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 $('more').open=false;$('accountTitle').textContent=account?'Your account':'Sign in';$('accountInfo').textContent='';accountPart(account?'':'accountOut');$('accountBox').showModal();
 if(account)accountTask(()=>showAccount(note));else if(!window.PublicKeyCredential){$('passNew').disabled=$('passIn').disabled=true;$('accountInfo').textContent='This browser does not support passkeys. Update it, or try another one.'}
}
if(ownSignIn){
 $('accountDemo').hidden=document.querySelector('meta[name=demo]')?.content!=='yes';
 $('wSignIn').hidden=Boolean(account);$('wSignIn').onclick=()=>openAccount();
 $('accountButton').hidden=false;$('accountButton').textContent=account?'Your account':'Sign in';$('accountButton').onclick=()=>openAccount();
 for(const a of document.querySelectorAll('.signIn a')){a.href='#account';a.removeAttribute('target');a.onclick=e=>{e.preventDefault();openAccount()}}
 // Codes cannot be shown again, so the window stays until they are saved.
 $('closeAccount').onclick=()=>{if(!$('accountCodes').hidden){$('accountInfo').textContent='Save your codes first, then choose Done.';return}$('accountBox').close()};
 $('accountBox').addEventListener('cancel',e=>{if(!$('accountCodes').hidden){e.preventDefault();$('closeAccount').onclick()}});
 $('passNew').onclick=()=>accountTask(async()=>{const {codes}=await makeKey('create');showCodes(codes,()=>location.reload())});
 $('passIn').onclick=()=>accountTask(async()=>{await useKey();if(location.hash!=='#plan')location.hash='work';location.reload()});
 $('passUse').onclick=()=>accountTask(async()=>{await accountCall('code',{code:$('passCode').value});location.hash='account';location.reload()});
 $('passAdd').onclick=()=>accountTask(async()=>{await sure(()=>makeKey('add'));await showAccount();$('accountInfo').textContent='Passkey added.'});
 $('passList').onclick=e=>{const id=e.target.closest('button')?.dataset.passkey;if(id&&confirm('Remove this passkey? The device that holds it can no longer sign in with it.'))accountTask(async()=>{await sure(()=>accountCall('remove',{id}));await showAccount();$('accountInfo').textContent='Passkey removed.'})};
 $('codeNew').onclick=()=>accountTask(async()=>{const {codes}=await sure(()=>accountCall('codes'));showCodes(codes,()=>accountTask(()=>showAccount()))});
 $('codeKept').onchange=()=>{$('codeDone').disabled=!$('codeKept').checked};
 $('codeDone').onclick=()=>{accountCodes=[];$('codeList').innerHTML='';afterCodes()};
 $('codeSave').onclick=()=>download('launchpress-backup-codes.txt','Launchpress backup codes for '+location.host+'\nEach works once. Keep them private.\n\n'+accountCodes.join('\n')+'\n','text/plain');
 $('codeCopy').onclick=async()=>{try{await navigator.clipboard.writeText(accountCodes.join('\n'));$('accountInfo').textContent='Copied.'}catch{getSelection().selectAllChildren($('codeList'));$('accountInfo').textContent='Selected. Copy them now.'}};
 $('signOut').onclick=()=>accountTask(async()=>{await accountCall('leave');history.replaceState(null,'',location.pathname);location.reload()});
 $('signOutAll').onclick=()=>accountTask(async()=>{await accountCall('leave',{everywhere:true});history.replaceState(null,'',location.pathname);location.reload()});
 $('eraseAccount').onclick=()=>{if(confirm('Delete your account for good? This removes your cloud copy, customer records, photos, private files and passkeys, and this account’s pages in this browser.'+(planMode?' A paid plan is cancelled at once, with no automatic refund.':'')+' Back up first if you want to keep your pages. It cannot be undone.'))accountTask(async()=>{await sure(()=>accountCall('erase'));await clearDevice();history.replaceState(null,'',location.pathname);location.reload()})};
 const next=location.hash;if(['#account','#work'].includes(next))history.replaceState(null,'',viewPath());
 // A device with nothing on it yet goes straight to the saved work, when there is any.
 const findWork=async()=>{if(!firstRun()||conflict)return;try{if(!(await api()).data)return}catch{return}if(!firstRun())return;closeWelcome();$('cloudButton').onclick()};
 if(account&&next==='#work')findWork();
 if(next==='#account'){if(account)openAccount('You used a backup code. If you lost your device, add a passkey for this one and remove the old one.')}
}
