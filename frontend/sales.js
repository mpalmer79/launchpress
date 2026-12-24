let customerMode=false,exactEmail='';
const states=['Pending','Paid','Delivered','Refunded','Cancelled'];
const ordersForProject=()=>projects[active].sales;
const emailOK=s=>/^[a-z0-9._+%-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s)&&!/%/.test(s);
function safeURL(s){
 try{let u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&!/\s/.test(s)}catch{return false}
}
function validateSales(rows=[]){
 if(!Array.isArray(rows))throw Error('Order records are invalid.');
 const refs=new Set();
 return rows.map(o=>{
 let keys=['ref','name','email','item','brand','date','url','state','changed'];
 if(keys.some(k=>typeof o[k]!=='string'||o[k].length>1500)||!o.ref.trim()||refs.has(o.ref.toLowerCase())||!states.includes(o.state)||!emailOK(o.email)||!Number.isSafeInteger(o.cents)||o.cents<0||o.cents>999999999||o.url&&!safeURL(o.url))throw Error('An order record is invalid.');
 refs.add(o.ref.toLowerCase());
 return {...Object.fromEntries(keys.map(k=>[k,o[k]])),cents:o.cents}
 })
}
function resetSales(){
 customerMode=false;exactEmail='';$('queryOrders').value='';$('filterOrders').selectedIndex=0;
}
function totals(rows){return rows.reduce((sum,o)=>sum+(['Paid','Delivered'].includes(o.state)?o.cents:0),0)}
function customers(rows){
 const map=new Map();
 for(let o of rows){let k=o.email.toLowerCase();if(!map.has(k))map.set(k,[]);map.get(k).push(o)}
 return [...map.values()]
}
const actionButton=(action,i,title)=>'<button type="button" data-action="'+action+'" data-index="'+i+'">'+title+'</button>';
function paintSales(){
 const rows=ordersForProject(),groups=customers(rows),q=$('queryOrders').value.trim().toLowerCase(),filter=$('filterOrders').value;
 $('storeName').textContent=projects[active].brand||'Untitled';
 $('collected').textContent=usd(totals(rows)/100);
 $('ready').textContent=rows.filter(o=>o.state==='Paid').length;
 $('people').textContent=groups.length;
 $('filterOrders').hidden=customerMode;
 const queued=!customerMode&&filter==='Paid';
 $('queue').textContent='Delivery queue ('+$('ready').textContent+')';
 $('queue').className=queued?'selected':'';
 $('listOrders').className=customerMode||queued?'':'selected';
 $('listCustomers').className=customerMode?'selected':'';
 let match=o=>exactEmail?o.email.toLowerCase()===exactEmail:[o.name,o.email,o.item,o.ref].some(s=>s.toLowerCase().includes(q));
 let items=customerMode?groups.map(g=>{
 let o=g[0];return !g.some(match)?'':'<div class=record><div class=row><b>'+esc(o.name)+'</b><b>'+usd(totals(g)/100)+'</b></div><small>'+esc(o.email)+' · '+g.length+' order(s)</small>'+actionButton('history',rows.indexOf(o),'View history')+' '+actionButton('forget',rows.indexOf(o),'Delete customer')+'</div>'
 }):rows.map((o,i)=>{
 if(!match(o)||filter!=='All orders'&&filter!==o.state)return '';
 let buttons={Pending:[['paid','Confirm payment'],['cancel','Cancel order']],Paid:[['file','Attach file'],['deliver','Send link'],['refund','Record refund']],Delivered:[['refund','Record refund']],Refunded:[],Cancelled:[]};
 return '<div class=record><div class=row><b>'+esc(o.name)+'</b><span class="tag '+o.state+'">'+o.state+'</span></div><small>'+esc(o.email)+'</small><div class=row><span>'+esc(o.item)+'</span><b>'+usd(o.cents/100)+'</b></div><small>'+esc(o.ref)+' · '+esc(o.date)+' · Updated '+esc(o.changed)+'</small><div class=row>'+[...buttons[o.state],['remove','Delete']].map(([a,t])=>actionButton(a,i,t)).join('')+'</div></div>'
 });
 $('records').innerHTML=items.join('')||'<div class=record><h3>'+(rows.length?'No matches':'No orders yet')+'</h3>'+(rows.length?'Change the search or filter.':'Record a sale or inquiry to start tracking payments and deliveries for this project.')+'</div>'
}
$('manage').onclick=()=>{tab='sales';render()};
$('queue').onclick=()=>{resetSales();$('filterOrders').value='Paid';paintSales()};
$('listOrders').onclick=()=>{resetSales();paintSales()};
$('listCustomers').onclick=()=>{resetSales();customerMode=true;paintSales()};
$('queryOrders').oninput=()=>{exactEmail='';paintSales()};$('filterOrders').onchange=paintSales;
$('closeBox').onclick=()=>$('orderBox').close();
function modal(title,body,button,run){
 $('commitOrder').disabled=false;
 $('modalTitle').textContent=title;$('formBody').innerHTML=body;$('commitOrder').textContent=button;$('formError').textContent='';
 $('orderForm').onsubmit=e=>{
 e.preventDefault();
 try{
 if(conflict||revision!==(localStorage.getItem(store('press2'))||''))throw Error('Your projects changed in another tab. Back up before refreshing.');
 const rows=ordersForProject(),next=validateSales(run(rows));
 const updated=projects.map((p,i)=>i===active?{...p,sales:next}:p);
 const data=JSON.stringify({projects:updated,active});
 localStorage.setItem(store('press2'),data);revision=data;projects=updated;
 $('orderBox').close();resetSales();paintSales();
 const paid=next.findIndex((o,i)=>o.state==='Paid'&&rows[i]?.state==='Pending'&&rows[i].ref===o.ref);
 if(paid>=0){$('queue').click();$('records').querySelector('[data-action="file"][data-index="'+paid+'"]')?.click()}
 }catch(err){$('formError').textContent=err.name==='QuotaExceededError'?'Storage full. Back up your records.':err.message||'Check the entered values.'}
 };
 $('orderBox').showModal()
}
const stamp=()=>new Date().toLocaleString();
$('newOrder').onclick=()=>{
 let d=fields();
 modal('Record order','<p>Enter one payment or invoice. Never enter card or bank details.</p><label>Customer name<input id=buyer required maxlength=90></label><label>Email<input id=address type=email required maxlength=200></label><label>Product or service<input required id=product maxlength=130 value="'+esc(d.item)+'"></label><label>Amount due (USD)<input id=amount type=number min=0 max=9999999.99 step=.01 required value="'+esc(d.price)+'"></label><label>Unique order or invoice reference<input id=reference maxlength=80 required placeholder="INV-1001"></label>','Save pending order',rows=>{
 let ref=$('reference').value.trim(),email=$('address').value.trim().toLowerCase(),name=$('buyer').value.trim(),item=$('product').value.trim(),cents=Math.round(100*Number($('amount').value));
 if(!name||!item||!ref||!emailOK(email))throw Error('Enter a name, item, valid email and reference.');
 if(rows.some(o=>o.ref.toLowerCase()===ref.toLowerCase()))throw Error('That order reference already exists.');
 let date=stamp();return [{name,email,item,ref,cents,date,changed:date,brand:d.brand,url:'',state:'Pending'},...rows]
 })
};
$('records').onclick=e=>{
 let btn=e.target.closest('button');if(!btn)return;
 let i=+btn.dataset.index,o=ordersForProject()[i],a=btn.dataset.action;
 if(a==='history'){resetSales();exactEmail=o.email.toLowerCase();$('queryOrders').value=o.email;paintSales();return}
 let info='<p><b>'+esc(o.name)+'</b><br>'+esc(o.email)+'<br>'+esc(o.ref)+' · '+esc(o.item)+' · '+usd(o.cents/100)+'</p>';
 let update=(state,url='')=>rows=>rows.map((row,j)=>j===i?{...row,state,url,changed:stamp()}:row);
 if(a==='remove')return modal('Delete order record',info+'<p>This removes the record from this browser. It does not refund the customer. Saved cloud copies and backups keep it until you replace them.</p><label><input type=checkbox required> Permanently delete this record</label>','Delete record',rows=>rows.filter((_,j)=>j!==i));
 if(a==='forget'){
 const key=o.email.toLowerCase(),count=ordersForProject().filter(r=>r.email.toLowerCase()===key).length;
 return modal('Delete customer','<p><b>'+esc(o.name)+'</b><br>'+esc(o.email)+'</p><p>This removes '+count+' order record(s) for this email from this project. Saved cloud copies and backups keep them until you replace them.</p><label><input type=checkbox required> Permanently delete these records</label>','Delete customer',rows=>rows.filter(r=>r.email.toLowerCase()!==key))
 }
 if(a==='file'&&o.state==='Paid')return attachment(o,i,update,info);
 if(a==='deliver'&&o.state==='Paid'){
 modal('Prepare delivery',info+'<label>Customer-specific HTTPS download link<input type=url id=asset maxlength=900 placeholder="https://…" required></label><small>Use a link you control. Review the recipient and access permissions first.</small><label>Delivery message<textarea id=letter rows=6 readonly></textarea></label><a id=compose hidden>Open email app ↗</a><label><input type=checkbox required> I sent the delivery link to this customer</label>','Mark delivered',rows=>{
 let url=$('asset').value.trim();if(!safeURL(url))throw Error('Enter a valid HTTPS link.');
 return update('Delivered')(rows)
 });
 $('asset').oninput=()=>{
 let url=$('asset').value.trim(),ok=safeURL(url);
 $('formBody').querySelector('input[type=checkbox]').checked=false;
 let message='Hi '+o.name+',\n\nThank you for your order '+o.ref+'. Here is your link for '+o.item+':\n'+(ok?url:'[Enter a private link above]')+'\n\n'+o.brand;
 $('letter').value=message;$('compose').hidden=!ok;
 $('compose').href=ok?'mailto:'+encodeURIComponent(o.email).replace('%40','@')+'?subject='+encodeURIComponent('Your order '+o.ref)+'&body='+encodeURIComponent(message):''
 };$('asset').oninput();return
 }
 let settings={paid:['Confirm payment','Paid','I verified the payment amount and reference with my provider.'],refund:['Record refund','Refunded','I issued a full refund outside Launchpress.'],cancel:['Cancel order','Cancelled','I verified this unpaid order should be cancelled.']}[a];
 if(!settings)return;
 modal(settings[0],info+'<p>This updates your records only.</p><label><input type=checkbox required> '+settings[2]+'</label>',settings[0],update(settings[1]))
};
function csvCell(v){
 let s=String(v);if(/^[\s\x00-\x1f]*[=+@-]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"'
}
$('exportSales').onclick=()=>{
 let table=[['Reference','Recorded','Customer','Email','Offer','Amount USD','Status','Updated'],...ordersForProject().map(o=>[o.ref,o.date,o.name,o.email,o.item,(o.cents/100).toFixed(2),o.state,o.changed])];
 download('orders.csv','\ufeff'+table.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
