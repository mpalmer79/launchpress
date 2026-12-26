async function fileRequest(id='',options={}){
 const res=await fetch('/api/products'+(id?'?id='+encodeURIComponent(id):''),{...options,headers:{...options.headers,'X-Launchpress':'1','X-Launchpress-Account':account},cache:'no-store'});
 if(res.redirected||!res.ok)throw Error((await res.json().catch(()=>({}))).error||'Sign in and retry.');
 return res
}
let fileRoom=0;
async function catalog(){const res=await fileRequest();fileRoom=Number(res.headers.get('X-Room'))||0;return res.json()}
async function reloadVault(){
 $('fileList').replaceChildren();
 try{
 const rows=await catalog();
 $('fileStatus').textContent=rows.length?'Only you can access these files.'+(fileRoom?' '+(rows.reduce((n,f)=>n+f.bytes,0)/1000000).toFixed(1)+' of '+fileRoom/1000000+' MB used.':''):'No files yet. Add your first digital product.';
 for(let f of rows){
 const box=document.createElement('div');box.className='record';
 box.innerHTML='<b>'+esc(f.label)+'</b><small>'+esc(f.filename)+' • '+(f.bytes/1000000).toFixed(2)+' MB • '+esc(new Date(f.created).toLocaleDateString())+'</small><button>Download</button> <button>Remove</button>';
 box.firstElementChild.nextElementSibling.nextElementSibling.onclick=async()=>{try{download(f.filename,await (await fileRequest(f.id)).blob(),'application/octet-stream')}catch(e){$('fileStatus').textContent=e.message}};
 box.lastElementChild.onclick=async()=>{if(confirm('Permanently remove '+f.filename+' from private storage?'))try{await fileRequest(f.id,{method:'DELETE'});reloadVault()}catch(e){$('fileStatus').textContent=e.message}};
 $('fileList').append(box)
 }
 }catch(e){$('fileStatus').textContent=e.message}
}
$('filesButton').onclick=()=>{$('fileOffer').value=fields().item;$('filePick').value='';$('vault').showModal();reloadVault()};
$('exitVault').onclick=()=>$('vault').close();
$('fileSend').onclick=async()=>{
 const f=$('filePick').files[0],label=$('fileOffer').value.trim();
 if(!f||!label||!f.size||f.size>8000000){$('fileStatus').textContent='Choose a file up to 8 MB and name the offer.';return}
 $('fileSend').disabled=true;$('fileStatus').textContent='Uploading…';
 try{await fileRequest('',{method:'POST',body:f,headers:{'X-Filename':encodeURIComponent(f.name),'X-Offer':encodeURIComponent(label)}});$('filePick').value='';await reloadVault()}
 catch(e){$('fileStatus').textContent=e.message}finally{$('fileSend').disabled=false}
};
function b64(data){
 let binary='';for(let i=0;i<data.length;i+=16384)binary+=String.fromCharCode(...data.subarray(i,i+16384));
 return btoa(binary).match(/.{1,76}/g).join('\r\n')
}
function letterFile(o,file,data){
 const bound='LP_'+crypto.randomUUID(),name=encodeURIComponent(file.filename).replaceAll("'",'%27');
 const text='Hi '+o.name+',\n\nThank you for your order '+o.ref+'. Your copy of '+o.item+' is attached.\n\n'+o.brand;
 return ['X-Unsent: 1','To: '+o.email,'Subject: Your digital purchase','MIME-Version: 1.0','Content-Type: multipart/mixed; boundary="'+bound+'"','','--'+bound,'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',b64(new TextEncoder().encode(text)),'--'+bound,'Content-Type: application/octet-stream',"Content-Disposition: attachment; filename*=UTF-8''"+name,'Content-Transfer-Encoding: base64','',b64(data),'--'+bound+'--',''].join('\r\n')
}
function attachment(o,i,update,info){
 let generated=false;
 modal('Deliver a file',info+'<label>Private product file<select id=selectFile><option value="">Loading…</option></select></label><button type=button id=makeDraft disabled>Download email draft</button><p id=attachmentStatus>Review the recipient and file. Open the .eml in a compatible email app, then send it manually.</p><label><input type=checkbox id=sentFile required disabled> I sent this attachment</label>','Mark delivered',rows=>{
 if(!generated||!$('sentFile').checked||rows[i]?.state!=='Paid')throw Error('Prepare and send the draft first.');
 return update('Delivered')(rows)
 });
 const select=$('selectFile'),button=$('makeDraft'),status=$('attachmentStatus'),sent=$('sentFile');
 $('commitOrder').disabled=true;
 sent.onchange=()=>{$('commitOrder').disabled=!sent.checked};
 catalog().then(rows=>{
 const match=rows.filter(f=>f.label===o.item);
 select.replaceChildren(new Option('Choose a file',''),...rows.map(f=>new Option(f.label+' • '+f.filename+' • '+new Date(f.created).toLocaleString(),f.id)));
 if(match.length===1)select.value=match[0].id;
 if(!rows.length)status.textContent='Close this window and add a product in Private files.';
 select.onchange=()=>{generated=false;sent.checked=false;sent.disabled=true;button.disabled=!select.value;if(select.isConnected)$('commitOrder').disabled=true};select.onchange();
 button.onclick=async()=>{
 const file=rows.find(f=>f.id===select.value);if(!file)return;
 button.disabled=select.disabled=true;
 try{
 const data=new Uint8Array(await (await fileRequest(file.id)).arrayBuffer());
 if(!select.isConnected||!$('orderBox').open)return;
 if(data.length!==file.bytes)throw Error('File size mismatch. Retry the download.');
 download('launchpress-draft.eml',letterFile(o,file,data),'message/rfc822');
 generated=true;sent.disabled=false;status.textContent='Draft prepared. Open it and verify the attachment before sending. No email was sent by Launchpress.'
 }catch(e){status.textContent=e.message}finally{button.disabled=select.disabled=false}
 }
 }).catch(e=>{status.textContent=e.message})
}
