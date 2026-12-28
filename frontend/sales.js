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
 return {...Object.fromEntries(keys.map(k=>[k,o[k]])),cents:o.cents,...(typeof o.at==='string'&&o.at.length<30&&Number.isFinite(Date.parse(o.at))?{at:o.at}:{}),...(isCurrency(o.currency)?{currency:o.currency}:{})}
 })
}
function resetSales(){
 customerMode=false;exactEmail='';$('queryOrders').value='';$('filterOrders').selectedIndex=0;
}
// Orders keep the currency they were recorded in. Older ones were all in US dollars. Totals never mix two.
const orderCurrency=o=>o.currency||'USD';
const counted=o=>['Paid','Delivered'].includes(o.state)&&orderCurrency(o)===$('currency').value;
function totals(rows){return rows.reduce((sum,o)=>sum+(counted(o)?o.cents:0),0)}
function customers(rows){
 const map=new Map();
 for(let o of rows){let k=o.email.toLowerCase();if(!map.has(k))map.set(k,[]);map.get(k).push(o)}
 return [...map.values()]
}
const actionButton=(action,i,title)=>'<button type="button" data-action="'+action+'" data-index="'+i+'">'+title+'</button>';
// Older records only have local date text. It is used when it reads back exactly the same, so 5/6 is never mistaken for 6/5.
function orderTime(o){
 if(o.at)return new Date(o.at);
 const t=new Date(o.date);return Number.isFinite(+t)&&t.toLocaleString()===o.date?t:null
}
const monthKey=t=>t.getFullYear()*12+t.getMonth();
const monthName=(k,style)=>new Date(Math.floor(k/12),k%12,1).toLocaleDateString('en-US',{month:style});
function months(rows,now=new Date()){
 const end=monthKey(now),list=Array.from({length:6},(_,i)=>({key:end-5+i,cents:0,count:0}));let undated=0;
 for(const o of rows)if(counted(o)){
 const t=orderTime(o);if(!t){undated++;continue}
 const m=list[monthKey(t)-end+5];if(m){m.cents+=o.cents;m.count++}
 }
 return {list,undated}
}
function paintOverview(rows){
 const {list,undated}=months(rows),now=list[5],before=list[4],top=Math.max(...list.map(m=>m.cents)),paid=rows.filter(counted).length,other=rows.filter(o=>['Paid','Delivered'].includes(o.state)).length-paid;
 $('collectedNote').textContent=paid?paid+(paid===1?' paid order, ':' paid orders, ')+cash(totals(rows)/100/paid)+' average':'No paid orders yet';if(other)$('collectedNote').textContent+='. '+other+' in another currency not counted';
 $('monthTotal').textContent=cash(now.cents/100);
 $('monthNote').textContent=before.cents?cash(before.cents/100)+' in '+monthName(before.key,'long'):now.count+(now.count===1?' paid order':' paid orders');const open=rows.filter(o=>o.state==='New').length;if(open)$('monthNote').textContent+='. '+open+' unpaid not counted';
 $('chart').hidden=!top;
 paint($('chart'),'<figcaption>Paid orders by month</figcaption><div class=bars>'+list.map(m=>'<div><span>'+(m.cents?cash(m.cents/100).replace(/\.00$/,''):'')+'</span><i style="height:'+(m.cents?Math.max(3,Math.round(m.cents/top*96)):0)+'px"></i><small>'+monthName(m.key,'short')+'</small></div>').join('')+'</div>'+(undated?'<small>'+undated+' older order(s) have no readable date. Edit them to add one.</small>':''))
}
function paintSales(){
 const rows=ordersForProject(),groups=customers(rows),q=$('queryOrders').value.trim().toLowerCase(),filter=$('filterOrders').value;
 $('storeName').textContent='Orders for '+(projects[active].brand||'this page');
 $('collected').textContent=cash(totals(rows)/100);
 $('ready').textContent=rows.filter(o=>o.state==='Paid').length;
 $('people').textContent=groups.length;paintOverview(rows);
 $('filterOrders').hidden=customerMode;$('salesTools').hidden=!rows.length;$('exportSales').hidden=!rows.length;
 const queued=!customerMode&&filter==='Paid';
 $('queue').setAttribute('aria-pressed',queued);
 $('listOrders').setAttribute('aria-pressed',!(customerMode||queued));
 $('listCustomers').setAttribute('aria-pressed',customerMode);
 let match=o=>exactEmail?o.email.toLowerCase()===exactEmail:[o.name,o.email,o.item,o.ref].some(s=>s.toLowerCase().includes(q));
 let items=customerMode?groups.map(g=>{
 let o=g[0];return !g.some(match)?'':'<div class=record><div class=row><b>'+esc(o.name)+'</b><b>'+cash(totals(g)/100)+'</b></div><small>'+esc(o.email)+' · '+g.length+' order(s)</small>'+actionButton('history',rows.indexOf(o),'View history')+' '+actionButton('forget',rows.indexOf(o),'Delete customer')+'</div>'
 }):rows.map((o,i)=>{
 if(!match(o)||filter!=='All orders'&&filter!==o.state)return '';
 let buttons={Pending:[['paid','Mark paid'],['cancel','Cancel']],Paid:[['papers','Print papers'],['file','Attach file'],['deliver','Send link'],['refund','Record refund']],Delivered:[['papers','Print papers'],['refund','Record refund']],Refunded:[],Cancelled:[]};
 return '<div class=record><div class=row><b>'+esc(o.name)+'</b><span class="tag '+o.state+'">'+o.state+'</span></div><small>'+esc(o.email)+'</small><div class=row><span>'+esc(o.item)+'</span><b>'+cash(o.cents/100,orderCurrency(o))+'</b></div><small>'+esc(o.ref)+' · '+esc(o.date)+' · Updated '+esc(o.changed)+'</small><div class=row>'+[...buttons[o.state],['edit','Edit'],['remove','Delete']].map(([a,t])=>actionButton(a,i,t)).join('')+'</div></div>'
 });
 $('records').innerHTML=items.join('')||(rows.length?'<div class="record empty"><h3>No matches</h3><p>Change the search or filter.</p></div>':'<div class="record empty"><h3>No orders yet</h3><p>When someone buys or asks, record it here. You will see who paid, what to deliver next and how each month went.</p></div>')
}
$('manage').onclick=()=>{tab='sales';render()};
$('queue').onclick=()=>{resetSales();$('filterOrders').value='Paid';paintSales()};
$('listOrders').onclick=()=>{resetSales();paintSales()};
$('listCustomers').onclick=()=>{resetSales();customerMode=true;paintSales()};
$('queryOrders').oninput=()=>{exactEmail='';paintSales()};$('filterOrders').onchange=paintSales;
$('closeBox').onclick=()=>$('orderBox').close();
function modal(title,body,button,run,follow=true){
 $('commitOrder').disabled=false;
 $('modalTitle').textContent=title;$('formBody').innerHTML=body;$('commitOrder').textContent=button;$('formError').textContent='';
 $('orderForm').onsubmit=e=>{
 e.preventDefault();
 try{
 if(conflict||revision!==(localStorage.getItem(store('press2'))||''))throw Error('Your pages changed in another tab. Back up, then reload.');
 const rows=ordersForProject(),next=validateSales(run(rows));
 const updated=projects.map((p,i)=>i===active?{...p,sales:next}:p);
 const data=snapshot(updated,active);
 localStorage.setItem(store('press2'),data);revision=data;projects=updated;
 $('orderBox').close();resetSales();paintSales();
 const paid=!follow?-1:next.findIndex((o,i)=>o.state==='Paid'&&rows[i]?.state==='Pending'&&rows[i].ref===o.ref);
 if(paid>=0&&account){$('queue').click();$('records').querySelector('[data-action="file"][data-index="'+paid+'"]')?.click()}
 }catch(err){$('formError').textContent=err.name==='QuotaExceededError'?'Storage full. Back up your records.':err.message||'Check the entered values.'}
 };
 $('orderBox').showModal()
}
const stamp=()=>new Date().toLocaleString();
const dayText=t=>t?[t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-'):'';
const orderFields=(o,state)=>'<label>Customer name<input id=buyer required maxlength=90 value="'+esc(o.name)+'"></label><label>Email<input id=address type=email required maxlength=200 value="'+esc(o.email)+'"></label><label>Product or service<input required id=product maxlength=400 value="'+esc(o.item)+'"></label><div class=grid><label>Amount ('+esc(orderCurrency(o))+')<input id=amount type=number inputmode=decimal min=0 max=9999999.99 step=.01 required value="'+esc(o.amount)+'"></label><label>Order date<input id=placed type=date value="'+o.day+'" max="'+dayText(new Date())+'"></label></div><label>Order or invoice number<input id=reference maxlength=80 required placeholder="INV-1001" value="'+esc(o.ref)+'"></label>'+(state?'<label>Status<select id=orderState>'+states.map(s=>'<option'+(s===state?' selected':'')+'>'+s+'</option>').join('')+'</select></label>':'');
// Checks the form. `except` is the row being edited, which may keep its own reference.
function readOrder(rows,except=-1){
 const ref=$('reference').value.trim(),email=$('address').value.trim().toLowerCase(),name=$('buyer').value.trim(),item=$('product').value.trim(),cents=Math.round(100*Number($('amount').value)),day=$('placed').value;
 if(!name||!item||!ref||!emailOK(email))throw Error('Enter a name, product, valid email and order number.');
 if(rows.some((o,j)=>j!==except&&o.ref.toLowerCase()===ref.toLowerCase()))throw Error('That order number is already used.');
 return {name,email,item,ref,cents,day}
}
// Reads an order sent with the page's order form, even when it was quoted in a reply. Anything it cannot find stays empty.
// "1,200.50" and "1.200,50" are the same amount. The last mark before one or two digits is the decimal one.
function plainTotal(text){
 const n=text.match(/\d[\d.,\s\u202f]*/)?.[0].replace(/\s/g,'').replace(/[.,]+$/,'')||'',m=n.match(/^(.*)[.,](\d{1,2})$/);
 return m?m[1].replace(/[.,]/g,'')+'.'+m[2]:n.replace(/[.,]/g,'')
}
function readEmail(text,own=''){
 const lines=String(text).split(/\r?\n/).map(s=>s.replace(/^[>\s]+/,'').trim()),after=(...keys)=>lines.map(s=>s.match(RegExp('^(?:'+keys.join('|')+')\\s*(.+)','i'))?.[1]).find(Boolean)||'',ours=k=>dictionary.get(k).map(x=>x.replace(/\s?:$/,'\\s*:'));
 // The choices for each piece follow their product, one per line with a dash.
 const chosen=i=>{const out=[];for(let n=i+1;/^- \S/.test(lines[n]||'');n++)out.push(lines[n].slice(2));return out.length?' ('+out.join('; ')+')':''};
 const items=lines.flatMap((s,i)=>{const m=s.match(/^(\d{1,2}) x (.+)$/);return m?[m[1]+' x '+m[2].replace(/,\s(?:(?:desde|à partir de|ab|da|a partir de|vanaf)\s)?\d[\d.,\s]*(?:€|£|[A-Z]{2,3}\$?|\$|kr|z\u0142)(?=\s|$).*$/,'').replace(/,\s(?:(?:desde|à partir de|ab|da|a partir de|vanaf)\s)?(?=[^,]*\d)(?:[^\w\s]|[A-Z]{2,3}\$?|[A-Z]\$|kr|z\u0142)\s?\d.*$/,'')+chosen(i)]:[]});
 const total=plainTotal(after(...ours('Total before delivery:'))),mail=/[a-z0-9._+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+/gi;
 const from=(after('From:','De\\s*:','Von:','Da:','Van:')+' '+lines.join(' ')).match(mail)?.find(x=>x.toLowerCase()!==own.toLowerCase())||'';
 return {items,total,email:from.toLowerCase(),name:after(...ours('Name:')).slice(0,90)}
}
// The number after the newest one, written the same way.
function nextRef(rows){
 const m=rows[0]?.ref.match(/^(.*?)(\d{1,9})$/);if(!m)return '';
 const used=new Set(rows.map(o=>o.ref.toLowerCase()));let n=+m[2],ref;do{ref=m[1]+String(++n).padStart(m[2].length,'0')}while(used.has(ref.toLowerCase()));return ref
}
$('formBody').addEventListener('input',e=>{
 if(e.target.id!=='pasted')return;const o=readEmail(e.target.value,fields().email);
 if(!o.items.length){$('pastedNote').textContent=e.target.value.trim()?'No order found in this text. Fill in the form below.':'';return}
 $('product').value=o.items.join(', ').slice(0,400);$('amount').value=o.total;if(o.name)$('buyer').value=o.name;if(o.email)$('address').value=o.email;
 const missing=[!o.name&&'the name',!o.email&&'the email address',!o.total&&'the amount'].filter(Boolean);$('pastedNote').textContent='Filled in from the email. '+(missing.length?'Add '+missing.join(' and ')+'.':'Check it before you save.')
});
$('newOrder').onclick=()=>{
 const d=fields(),today=dayText(new Date());
 modal('Record order','<p>One payment or invoice. Never enter card or bank details.</p>'+(basketItems(d).length?'<label>Paste an order email <span class=opt>optional</span><textarea id=pasted rows=3 placeholder="I would like to order: …"></textarea></label><small id=pastedNote role=status></small>':'')+orderFields({name:'',email:'',item:d.item,amount:onSale(d)?d.sale:hasPrice(d)?d.price:'',currency:d.currency,ref:nextRef(ordersForProject()),day:today}),'Save as pending',rows=>{
 const {day,...o}=readOrder(rows),t=day&&day!==today?new Date(day+'T12:00'):new Date();
 return [{...o,date:t.toLocaleString(),at:t.toISOString(),changed:stamp(),brand:d.brand,url:'',state:'Pending',currency:d.currency},...rows]
 })
};
$('records').onclick=e=>{
 let btn=e.target.closest('button');if(!btn)return;
 let i=+btn.dataset.index,o=ordersForProject()[i],a=btn.dataset.action;
 if(a==='history'){resetSales();exactEmail=o.email.toLowerCase();$('queryOrders').value=o.email;paintSales();return}
 let info='<p><b>'+esc(o.name)+'</b><br>'+esc(o.email)+'<br>'+esc(o.ref)+' · '+esc(o.item)+' · '+cash(o.cents/100,orderCurrency(o))+'</p>';
 let update=(state,url='')=>rows=>rows.map((row,j)=>j===i?{...row,state,url,changed:stamp()}:row);
 if(a==='edit'){
 const was=dayText(orderTime(o));
 return modal('Edit order','<p>This changes your record only. It does not charge, refund or email anyone.</p>'+orderFields({...o,amount:(o.cents/100).toFixed(2),day:was},o.state),'Save changes',rows=>{
 const {day,...next}=readOrder(rows,i),moved=day&&day!==was?new Date(day+'T12:00'):null;
 return rows.map((row,j)=>j===i?{...row,...next,state:$('orderState').value,changed:stamp(),...(moved?{date:moved.toLocaleString(),at:moved.toISOString()}:{})}:row)
 },false)
 }
 if(a==='papers'){
 btn.disabled=true;$('status').textContent='Making a receipt, a packing slip and a thank you card…';
 return printPdf(fields(),['receipt','slip','thanks'],false,o).then(file=>{download('order-'+slug(o.ref)+'.pdf',file,'application/pdf');$('status').textContent='The papers for this order are in your downloads. They hold customer details, so keep them private.'}).catch(()=>{$('status').textContent='The papers could not be made. Try again.'}).finally(()=>{btn.disabled=false})
 }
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
 let table=[['Reference','Recorded','Customer','Email','Offer','Amount','Currency','Status','Updated'],...ordersForProject().map(o=>[o.ref,o.date,o.name,o.email,o.item,(o.cents/100).toFixed(2),orderCurrency(o),o.state,o.changed])];
 download('orders.csv','\ufeff'+table.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
