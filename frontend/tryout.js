// Preview as customer: the same file a download gives, running in a window of its own, so options, amounts and totals work as
// they do for a buyer. The editor's own preview runs no scripts and is for changing things. The frame has an origin of its own
// and no network. Links stop here: an email draft or checkout address is shown, and nothing is sent, opened or paid.
let tryFrame=null,tryBack=null,tryHtml='',tryLinks=new Set();
// Copied into the page with toString(). It must not use outside variables. The page's own rules run first, so an order with
// an option missing is stopped by the page, as it is for a buyer.
function tryGuard(){
 const stop=e=>{const a=e.target.closest?.('a[href]');if(!a||a.getAttribute('href').startsWith('#')||e.defaultPrevented)return;e.preventDefault();parent.postMessage({tryout:'link',href:a.href},'*')};
 addEventListener('click',stop);addEventListener('auxclick',stop);
 addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))parent.postMessage({tryout:'close'},'*')})
}
const tryPage=d=>{const html=page(d),end=html.lastIndexOf('</body>'),at=end<0?html.length:end;return html.slice(0,at)+'<script>('+tryGuard+')()</script>'+html.slice(at)};
// What a link would do, as plain data.
function tryRead(href,links=tryLinks){
 let u;try{u=new URL(href)}catch{return null}
 if(u.protocol==='mailto:'){let to=u.pathname;try{to=decodeURIComponent(to)}catch{}return {kind:'email',to,subject:u.searchParams.get('subject')||'',body:(u.searchParams.get('body')||'').replace(/\r\n/g,'\n')}}
 return u.protocol==='https:'?{kind:links.has(u.href)?'checkout':'link',href:u.href,host:u.hostname}:null
}
function showTry(x){
 const box=$('tryOut');box.hidden=!x;if(!x)return box.replaceChildren();
 box.innerHTML='<div class=row><h3>'+{email:'The buyer’s email draft',checkout:'The checkout link',link:'A link on your page'}[x.kind]+'</h3><button type=button id=tryOutClose>Hide</button></div>'+(x.kind==='email'?'<dl><dt>To</dt><dd>'+esc(x.to)+'</dd><dt>Subject</dt><dd>'+esc(x.subject)+'</dd></dl><pre tabindex=0 role=region aria-label="Email text">'+(esc(x.body)||'The buyer writes the email.')+'</pre><p>Nothing was sent. In your real page this opens in the buyer’s own email app.</p>':'<p><b>'+esc(x.host)+'</b></p><p class=tryHref>'+esc(x.href)+'</p><p>'+(x.kind==='checkout'?'Nothing was opened or paid. Open the address yourself once, to be sure that it leads to the right product.':'Nothing was opened.')+'</p>');
 $('tryOutClose').onclick=()=>{showTry(null);tryFrame?.focus()};$('trySaid').textContent=x.kind==='email'?'Email draft ready. Nothing was sent.':'Link to '+x.host+'. Nothing was opened.'
}
function startTry(){
 const d=fields(),links=[d.pay,...offers(d).map(o=>o.url)].filter(x=>x&&safeURL(x));tryLinks=new Set(links.map(x=>new URL(x).href));tryHtml=tryPage(d);showTry(null);
 // A new frame each time, so the browser's back button does not step through them.
 tryFrame=document.createElement('iframe');tryFrame.title='Your page, as a customer uses it';tryFrame.setAttribute('sandbox','allow-scripts');tryFrame.src=$('tryView').dataset.frame;$('tryStage').replaceChildren(tryFrame)
}
function sizeTry(phone){$('tryStage').classList.toggle('narrow',phone);$('tryWide').setAttribute('aria-pressed',!phone);$('tryPhone').setAttribute('aria-pressed',phone)}
function openTry(from){
 tryBack=from||null;const bad=missing(fields())[0];$('tryNote').textContent=bad?bad[2]:canOrder(fields())?'This is the page you download. Nothing is sent or paid here.':'Buyers cannot order yet. Add an email or checkout link first.';
 startTry();sizeTry(innerWidth>760&&$('phone').getAttribute('aria-pressed')==='true');$('tryView').showModal();$('tryClose').focus()
}
$('tryPage').onclick=e=>openTry(e.currentTarget);$('tryGuide').onclick=e=>{if(!leaveProduct())return;openTry(e.currentTarget)};
$('tryClose').onclick=()=>$('tryView').close();$('tryAgain').onclick=startTry;$('tryWide').onclick=()=>sizeTry(false);$('tryPhone').onclick=()=>sizeTry(true);
$('tryView').addEventListener('close',()=>{tryFrame=null;tryHtml='';$('tryStage').replaceChildren();showTry(null);tryBack?.focus({preventScroll:true})});
globalThis.addEventListener?.('message',e=>{
 if(!tryFrame||e.source!==tryFrame.contentWindow)return;
 if(e.data==='launchpress-tryout-ready')tryFrame.contentWindow.postMessage({page:tryHtml},'*');
 else if(e.data?.tryout==='close')$('tryView').close();
 else if(e.data?.tryout==='link'&&typeof e.data.href==='string'&&e.data.href.length<20000)showTry(tryRead(e.data.href))
});
