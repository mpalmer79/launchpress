// The three made-up example shops under the first sentence, and the window they open in.
// The pages come from scripts/showcase.mjs. They run in a frame with an origin of their own, so they cannot reach
// saved projects, the account or the cloud. Opening one loads a file and saves nothing.
const shopButtons=()=>[...$('stories').querySelectorAll('button[data-promo]')];
let shopAt=0,shopKind='page',shopFrame=null,shopBack=null;
function showShop(i,kind=shopKind){
 const all=shopButtons(),n=all.length,b=all[shopAt=(i+n)%n],near=k=>all[(shopAt+k+n)%n].dataset.name,stage=$('shopStage');shopKind=kind;
 $('shopName').textContent=b.dataset.name;$('shopNote').textContent='Fictional example. Nothing here is for sale.';$('shopNote').className='';$('shopPrev').setAttribute('aria-label','Previous example: '+near(-1));$('shopNext').setAttribute('aria-label','Next example: '+near(1));
 for(const x of $('shopKind').children)x.setAttribute('aria-pressed',x.dataset.show===kind);
 if(coachOn)openCoachShop(shopAt);$('shopSize').hidden=kind!=='page';stage.classList.toggle('ads',kind==='ads');stage.scrollTop=0;
 // The ads are plain pictures, kept beside each story until someone asks for them.
 if(kind==='ads'){shopFrame=null;stage.classList.remove('waiting');stage.replaceChildren(b.closest('article').querySelector('template').content.cloneNode(true));return}
 // A new frame each time, so the browser's back button does not step through the examples.
 shopFrame=document.createElement('iframe');shopFrame.title=b.dataset.name+(kind==='promo'?', example promo':', example storefront');shopFrame.setAttribute('sandbox','allow-scripts');shopFrame.src=kind==='promo'?b.dataset.promo:b.dataset.shop;
 stage.classList.add('waiting');const mine=shopFrame;mine.onload=()=>{if(mine===shopFrame)stage.classList.remove('waiting')};
 stage.replaceChildren(shopFrame)
}
function sizeShop(phone){$('shopStage').classList.toggle('narrow',phone);$('shopWide').setAttribute('aria-pressed',!phone);$('shopPhone').setAttribute('aria-pressed',phone)}
$('stories').addEventListener('click',e=>{
 const from=e.target.closest('[data-shop]');if(!from)return;
 sizeShop(false);showShop(shopButtons().findIndex(b=>b.dataset.shop===from.dataset.shop),from.dataset.show||'page');shopBack=from.closest('.matching')?from:null;$('shopView').showModal();placeLauncher();$('shopClose').focus()
});
$('shopPrev').onclick=()=>showShop(shopAt-1);$('shopNext').onclick=()=>showShop(shopAt+1);
$('shopKind').onclick=e=>{const b=e.target.closest('button');if(b)showShop(shopAt,b.dataset.show)};
$('shopWide').onclick=()=>sizeShop(false);$('shopPhone').onclick=()=>sizeShop(true);
$('shopClose').onclick=()=>$('shopView').close();
// The event comes a moment after closing. By then someone fast on the keyboard may have opened the next one.
$('shopView').addEventListener('close',()=>{if($('shopView').open)return;shopFrame=null;$('shopStage').replaceChildren();if(!$('stepOne').contains(document.activeElement))(shopBack?.matches('button')?shopBack:shopButtons()[shopAt]).focus({preventScroll:true})});
// Only fills in the sentence. A page is made when the visitor asks for one.
$('shopLike').onclick=()=>{
 const b=shopButtons()[shopAt],text=b.dataset.like,[template,scheme]=b.dataset.look.split(',');likeShop={name:b.dataset.name,template,scheme};$('shopView').close();$('wIdea').value=text;$('wError').textContent='';liveLooks();$('stepOne').scrollIntoView();$('wIdea').focus({preventScroll:true})
};
// A project of its own, added beside the others. The example itself never changes.
$('shopCopy').onclick=async()=>{
 const b=shopButtons()[shopAt],go=$('shopCopy');go.disabled=true;go.textContent='Making your copy…';
 try{
 const res=await fetch(b.dataset.copy);if(!res.ok)throw Error();const [d]=parseProjects({projects:[{...blank(),...await res.json()}]});await keepPhotos([d]);
 withSamples(()=>{if($('shopView').open)$('shopView').close();welcomed=true;finishWelcome(d);$('status').textContent='This is your own copy of '+b.dataset.name+'. Put in your name, words and photos.'})
 }catch{$('shopNote').className='bad';$('shopNote').textContent='The copy could not be made. Check your connection and try again.'}
 finally{go.disabled=false;go.textContent='Use This Template'}
};
$('seeStories').onclick=()=>{$('storiesTitle').scrollIntoView({behavior:globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('storiesTitle').focus({preventScroll:true})};
$('startNow').onclick=()=>{$('stepOne').scrollIntoView();$('wIdea').focus({preventScroll:true})};
// Escape inside the frame closes the window too. The example can say nothing else to this page.
globalThis.addEventListener?.('message',e=>{if(shopFrame&&e.source===shopFrame.contentWindow&&e.data==='launchpress-example-close')$('shopView').close()});
