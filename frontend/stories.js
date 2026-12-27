// The three made-up example shops under the first sentence, and the window they open in.
// The pages come from scripts/showcase.mjs. They run in a frame with an origin of their own, so they cannot reach
// saved projects, the account or the cloud. Opening one loads a file and saves nothing.
const shopButtons=()=>[...$('stories').querySelectorAll('button[data-shop]')];
let shopAt=0,shopFrame=null,shopLiked=false;
function showShop(i){
 const all=shopButtons(),n=all.length,b=all[shopAt=(i+n)%n],near=k=>all[(shopAt+k+n)%n].dataset.name;
 $('shopName').textContent=b.dataset.name;$('shopPrev').setAttribute('aria-label','Previous example: '+near(-1));$('shopNext').setAttribute('aria-label','Next example: '+near(1));
 // A new frame each time, so the browser's back button does not step through the examples.
 shopFrame=document.createElement('iframe');shopFrame.title=b.dataset.name+', example storefront';shopFrame.setAttribute('sandbox','allow-scripts');shopFrame.src=b.dataset.shop;
 $('shopStage').classList.add('waiting');const mine=shopFrame;mine.onload=()=>{if(mine===shopFrame)$('shopStage').classList.remove('waiting')};
 $('shopStage').replaceChildren(shopFrame)
}
function sizeShop(phone){$('shopStage').classList.toggle('narrow',phone);$('shopWide').setAttribute('aria-pressed',!phone);$('shopPhone').setAttribute('aria-pressed',phone)}
$('stories').addEventListener('click',e=>{
 const from=e.target.closest('[data-shop]');if(!from)return;
 sizeShop(false);showShop(shopButtons().findIndex(b=>b.dataset.shop===from.dataset.shop));$('shopView').showModal();$('shopClose').focus()
});
$('shopPrev').onclick=()=>showShop(shopAt-1);$('shopNext').onclick=()=>showShop(shopAt+1);
$('shopWide').onclick=()=>sizeShop(false);$('shopPhone').onclick=()=>sizeShop(true);
$('shopClose').onclick=()=>$('shopView').close();
// The event comes a moment after closing. By then someone fast on the keyboard may have opened the next one.
$('shopView').addEventListener('close',()=>{if($('shopView').open)return;shopFrame=null;$('shopStage').replaceChildren();if(!shopLiked)shopButtons()[shopAt].focus({preventScroll:true});shopLiked=false});
// Only fills in the sentence. A page is made when the visitor asks for one.
$('shopLike').onclick=()=>{
 const text=shopButtons()[shopAt].dataset.like;shopLiked=true;$('shopView').close();$('wIdea').value=text;$('wError').textContent='';liveLooks();$('welcome').scrollTop=0;$('wIdea').focus()
};
$('seeStories').onclick=()=>{$('storiesTitle').scrollIntoView({behavior:globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('storiesTitle').focus({preventScroll:true})};
// Escape inside the frame closes the window too. The example can say nothing else to this page.
globalThis.addEventListener?.('message',e=>{if(shopFrame&&e.source===shopFrame.contentWindow&&e.data==='launchpress-example-close')$('shopView').close()});
