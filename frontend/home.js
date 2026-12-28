// Which view is open, and how to get back to the first page. The address says it: "/" is always the first page, "/#editor" and
// "/#launch" are work in progress. So a refresh, a restored tab or a bookmark opens what it names, and a plain visit starts at home.
// Only the view changes here, never a project.
const placeOf=()=>{const h=typeof location==='undefined'?'':location.hash;return h==='#editor'||h==='#launch'?h.slice(1):['#plan','#paid','#work','#account'].includes(h)?'link':''};
// Read once: the account window and the plan clear their own addresses while the photos are still loading.
const cameTo=placeOf();
const viewNow=()=>!$('welcome').hidden?'':launchOpen?'launch':'editor';
const viewPath=()=>location.pathname+location.search+(viewNow()&&'#'+viewNow());
// Going to work and going home are steps for the Back button. Between editor and guide the address only changes.
function markPlace(fresh=false){
 placeLauncher();if(coachOn)later(placeCoach);followCoach();const now=viewNow(),was=placeOf();if(was==='link'&&!fresh)return;
 if(now==='editor')rememberLaunch(false);
 if(typeof history==='undefined'||now===was)return;
 try{history[fresh||now&&was?'replaceState':'pushState'](null,'',viewPath())}catch{}
}
// The page to go on with: the one that was open, or the latest one somebody worked on.
const lastWork=()=>!untouched(projects[active])?active:projects.map((p,i)=>untouched(p)?-1:i).filter(i=>i>=0).pop()??-1;
const canResume=i=>{try{return i===active&&Boolean(projects[i].launchStep)&&Boolean(localStorage.getItem(store('pressLaunch')))}catch{return false}};
function paintHome(){
 const i=lastWork(),back=i>=0||legacy.length>0;$('carryOn').hidden=!back;$('startLaunch').className=back?'':'primary';
 $('carryText').textContent=canResume(i)?'Resume My Launch':'Continue My Project';
 $('heroNote').textContent=i>=0?'Last open: '+(projects[i].brand||projects[i].item||'Untitled')+'. Your work is saved in this browser.':'Free to try. No account needed. Your work stays in this browser.'
}
$('carryOn').onclick=()=>withSamples(()=>{const i=lastWork();if(canResume(i))return resumeLaunch();if(i>=0&&i!==active)openProject(i);closeWelcome();$(tab==='sales'?'manage':tab).focus()});
// False when someone chose to stay with a product they have not finished.
function goHome(){
 if(!$('welcome').hidden){$('wBack').onclick();$('welcome').scrollTop=0;return true}
 if(launchOpen){if(!leaveProduct())return false;const going=!launchStarting;if(queued)render();hideLaunch();rememberLaunch(going)}else if(queued)render();
 openWelcome();return true
}
for(const id of ['homeTop','homeLaunch','homeEditor'])$(id).onclick=goHome;
globalThis.addEventListener?.('popstate',()=>{
 const to=placeOf(),was=viewNow();if(to==='link'||to===was||document.body.classList.contains('loading'))return;
 // With a window open, Back closes that window and nothing else.
 const box=document.querySelector('dialog[open]');
 if(box){if(box.dispatchEvent(new Event('cancel',{cancelable:true})))box.close()}
 else if(coachOn&&!coachWide())closeCoach();
 else if(!to)goHome();
 else if(to==='launch'&&!launchOpen){if(projects[active].launchStep)resumeLaunch();else openLaunch()}
 else if(to==='editor'){if(launchOpen){if(leaveProduct())closeLaunch()}else closeWelcome()}
 if(viewNow()===was)try{history.pushState(null,'',viewPath())}catch{}
});
