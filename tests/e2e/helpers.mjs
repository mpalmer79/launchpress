import {after,before} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as playwright from 'playwright';
// E2E_BROWSER picks the engine: chromium, firefox or webkit (the engine in Safari).
export const engine=process.env.E2E_BROWSER||'chromium';
// Firefox and WebKit draw in software on test machines, which is slow. The limit is higher; the checks are the same.
const slow=engine!=='chromium';
export const old=JSON.parse(readFileSync('tests/fixtures/workspace-1.7.json','utf8'));
export const idea='Sell handmade soy candles for apartment renters at $24 called Ember & Oak. Include three scents, a 40 hour burn time and gift wrapping.';
let browser;
before(async()=>{browser=await playwright[engine].launch()});
after(()=>browser.close());
// A fresh browser profile. Any page error or console error fails the test when it closes.
export async function visit(t,{width=1360,height=850,user='',seed={},allow,url=process.env.E2E_URL,prepare}={}){
 const context=await browser.newContext({viewport:{width,height},baseURL:url,ignoreHTTPSErrors:url.startsWith('https'),hasTouch:width<600,...(user?{extraHTTPHeaders:{'oai-authenticated-user-id':user}}:{})});
 const page=await context.newPage(),errors=[];
 page.setDefaultTimeout(slow?30000:8000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&!allow?.test(m.text()))errors.push(m.text())});
 if(Object.keys(seed).length)await page.addInitScript(seed=>{if(origin!=='null'&&!localStorage.seeded){for(const k in seed)localStorage.setItem(k,seed[k]);localStorage.seeded='1'}},seed);
 await prepare?.(page,context);await page.goto('/');
 // WebKit prints this when the preview checks whether clicks work in its frame, up to twice per load. Anything else still fails.
 const notice="Blocked script execution in 'about:srcdoc' because the document's frame is sandboxed and the 'allow-scripts' permission is not set.";
 let loads=0;page.on('load',()=>loads++);
 t.after(async()=>{await context.close();const known=errors.filter(e=>engine==='webkit'&&e===notice);assert.ok(known.length<=2*(loads+1),'too many notices');assert.deepEqual(errors.filter(e=>!known.includes(e)),[])});
 return page
}
export async function make(page,text=idea,look=0,open=true){
 await page.fill('#wIdea',text);await page.click('#wGo');await page.locator('#wLooks button').nth(look).click();
 await page.locator('#welcome').waitFor({state:'hidden'});
 if(open)await page.click('#web');
 return page.frameLocator('#device iframe')
}
export const fits=async page=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'nothing scrolls sideways');
const axe=readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8');
export async function accessible(page,label){
 // Colors are measured once things have landed, not while they fade in. Endless and scroll-driven motion is not waited for.
 // Browsers pause motion inside a closed menu, so something nobody can see would never land. It has no colors to measure either.
 await page.waitForFunction(()=>!(window.stillMoving=document.getAnimations().filter(a=>a.timeline===document.timeline&&a.effect.getComputedTiming().endTime!==Infinity&&!['finished','idle'].includes(a.playState)&&a.effect.target?.checkVisibility()!==false).map(a=>(a.effect.target?.id||a.effect.target?.className)+' '+(a.animationName||a.transitionProperty)+' '+a.playState)).length).catch(async e=>{throw Error(label+': still moving: '+await page.evaluate(()=>window.stillMoving),{cause:e})});
 // The page's own security policy blocks added scripts, so axe is evaluated instead of inserted.
 await page.evaluate(axe);
 const found=await page.evaluate(()=>axe.run(document,{iframes:false,runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target+' '+(n.any[0]?.message||'')).join(' | '))));
 assert.deepEqual(found,[],label)
}
