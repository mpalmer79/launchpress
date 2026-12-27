// The paid plan on a site of your own. Designing, backups and order records are always free.
// Where there is no billing, such as OpenAI Sites, the page says nothing about a plan and none of this shows.
const planMode=['free','paid','demo'].find(v=>v===document.querySelector('meta[name=plan]')?.content)||'';
let planPaid=planMode!=='free';
// Everything that hands over a finished file, and everything that adds to the cloud. The server checks the cloud ones again.
const planButtons='#kitAll,#kitPage,#graphic,#htmlMovie,#recordMovie,#weekSave,#weekFilm,#weekCalendar,#logoSave,#boardSave,[data-save],[data-saveday],[data-filmday],[data-saveworld],[data-print],#uploadCloud,#fileSend';
const planMoney=p=>{const f=new Intl.NumberFormat(undefined,{style:'currency',currency:p.currency}),n=f.resolvedOptions().maximumFractionDigits;return f.format(p.amount/10**n).replace(/([.,])0+(?=\D*$)/,'')+(p.count===1?' a '+p.every:' every '+p.count+' '+p.every+'s')};
function planView(p){
 planPaid=p.paid||planMode==='demo';const day=p.until?new Date(p.until).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}):'';
 $('planState').textContent=!p.paid?(p.waiting?'Your payment is being confirmed. This can take a minute.':p.had?'Your plan has ended. Your pages are still here, and you can still load or delete your cloud copy.':''):p.status==='past_due'?'Your last payment did not go through. Choose Manage plan to update your card.':p.stopping?'You have the plan until '+day+'. It will not renew.':'You have the plan.'+(day?' It renews on '+day+'.':'');
 $('planState').hidden=!$('planState').textContent;$('planBuy').hidden=p.paid||p.waiting;$('planManage').hidden=!p.paid&&!p.had;$('planAgain').hidden=!p.waiting
}
// One thing at a time, with a plain message when it does not work.
async function planTask(task){
 const buttons=['planBuy','planManage','planAgain','planSignIn'].map($);for(const b of buttons)b.disabled=true;$('planInfo').textContent='';
 try{await task()}catch(e){$('planInfo').textContent=e.message}finally{for(const b of buttons)b.disabled=false}
}
const planLook=async()=>{const p=await accountCall('plan');planView(p);return p};
function openPlan(why=''){
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 $('more').open=false;$('planWhy').textContent=why;$('planWhy').hidden=!why;$('planState').hidden=$('planBuy').hidden=$('planManage').hidden=$('planAgain').hidden=true;$('planSignIn').hidden=Boolean(account);$('planBox').showModal();
 planTask(async()=>{const cost=accountCall('price').then(p=>{$('planPrice').textContent=planMoney(p)});if(account)await planLook();await cost})
}
// Back from paying. Paddle can need a few seconds to finish.
async function planPaidNow(){
 openPlan();$('planState').hidden=false;$('planState').textContent='Checking your payment…';
 await planTask(async()=>{for(let i=0;i<8;i++){if((await planLook()).paid){$('planInfo').textContent='Thank you. Everything is open now.';return}await new Promise(r=>setTimeout(r,1500+i*500))}throw Error('Your payment is not confirmed yet. If you paid, check again in a minute. Do not pay twice.')})
}
if(planMode){
 // A demonstration shows the plan but asks nobody to take it.
 $('planButton').hidden=false;$('accountPlan').hidden=planMode==='demo';$('planDemo').hidden=planMode!=='demo';$('planButton').onclick=()=>openPlan();
 // Runs before any other click handler, so a new download only needs its name in the list above.
 document.addEventListener('click',e=>{const b=e.target.closest?.(planButtons);if(!b||planPaid)return;e.preventDefault();e.stopImmediatePropagation();openPlan(b.matches('#uploadCloud,#fileSend')?'Saving to your private account is part of the plan.':'Your design is ready. Downloading it is part of the plan.')},true);
 $('closePlan').onclick=()=>$('planBox').close();
 // The address remembers where to go after signing in, unless the person changes their mind.
 $('planSignIn').onclick=()=>{history.replaceState(null,'','#plan');openAccount()};
 $('accountBox').addEventListener('close',()=>{if(location.hash==='#plan')history.replaceState(null,'',location.pathname)});
 for(const [id,action] of [['planBuy','buy'],['planManage','manage']])$(id).onclick=()=>planTask(async()=>{const {go}=await accountCall(action);location.href=go});
 $('planAgain').onclick=()=>planTask(planLook);
 const to=location.hash;if(['#plan','#paid'].includes(to)){history.replaceState(null,'',location.pathname);if(to==='#paid'&&account)planPaidNow();else openPlan()}
}
