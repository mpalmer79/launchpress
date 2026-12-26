// The passkey sign-in, on the build for a site of your own.
import test from 'node:test';import assert from 'node:assert/strict';
import {visit,make,accessible,fits,engine} from './helpers.mjs';import {softKey} from '../softkey.mjs';
const url=process.env.E2E_OWN_URL;
// Chromium has a real test passkey device. The others get a software one that answers the same browser calls.
function device(){
 let keys=[],sessions=[];
 return async(page,context)=>{
 if(engine==='chromium'){
 const cdp=await context.newCDPSession(page);await cdp.send('WebAuthn.enable');const {authenticatorId}=await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}});
 for(const credential of sessions.length?(await sessions.at(-1).cdp.send('WebAuthn.getCredentials',{authenticatorId:sessions.at(-1).authenticatorId})).credentials:[])await cdp.send('WebAuthn.addCredential',{authenticatorId,credential});
 sessions.push({cdp,authenticatorId});return
 }
 await page.exposeFunction('softMake',async o=>{const k=await softKey();keys.push(k);return k.create(o)});await page.exposeFunction('softUse',o=>keys.at(-1).get(o));
 await page.addInitScript(()=>{
 const pack=d=>btoa(String.fromCharCode(...new Uint8Array(d))).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''),open=t=>Uint8Array.from(atob(t.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)).buffer;
 window.PublicKeyCredential??=class{};
 const credentials={async create({publicKey:p}){const r=await window.softMake({challenge:pack(p.challenge),user:pack(p.user.id),origin:location.origin});return {rawId:open(r.id),response:{clientDataJSON:open(r.client),getPublicKey:()=>open(r.key),getAuthenticatorData:()=>open(r.data),getPublicKeyAlgorithm:()=>r.alg}}},async get({publicKey:p}){const r=await window.softUse({challenge:pack(p.challenge),origin:location.origin});return {rawId:open(r.id),response:{clientDataJSON:open(r.client),authenticatorData:open(r.data),signature:open(r.signature)}}}};
 Object.defineProperty(navigator,'credentials',{value:credentials,configurable:true})
 })
 }
}
const account=page=>page.evaluate(()=>document.querySelector('meta[name=account]').content);
const openMenu=async page=>{await page.click('#more summary');await page.click('#accountButton')};

test('make an account with a passkey, save to the cloud, sign out, and find the work on another device',async t=>{
 const prepare=device(),page=await visit(t,{url,prepare});await make(page,'Handmade mugs for £24 called Slow Kiln');assert.equal(await account(page),'');
 await openMenu(page);await accessible(page,'sign in');await page.click('#passNew');await page.locator('#codeList li').first().waitFor();assert.equal(await page.locator('#codeList li').count(),8);await accessible(page,'backup codes');
 await page.click('#closeAccount');assert.ok(await page.isVisible('#codeList'),'codes stay until they are saved');const codes=await page.locator('#codeList li').allTextContents();
 const [file]=await Promise.all([page.waitForEvent('download'),page.click('#codeSave')]);assert.equal(file.suggestedFilename(),'launchpress-backup-codes.txt');
 await page.check('#codeKept');await Promise.all([page.waitForEvent('load'),page.click('#codeDone')]);const tag=await account(page);assert.match(tag,/^[0-9a-f]{24}$/);
 // Work from before the account is offered, never taken without asking.
 await page.click('#adoptLegacy');await page.waitForFunction(()=>$('brand').value==='Slow Kiln');
 await page.click('#more summary');await page.click('#cloudButton');await page.locator('#uploadCloud:enabled').click();await page.getByText('Saved. Cloud version 1').waitFor();await page.click('#dismissCloud');
 await openMenu(page);await page.getByText('8 codes left').waitFor();await accessible(page,'account');await Promise.all([page.waitForEvent('load'),page.click('#signOut')]);assert.equal(await account(page),'');
 const phone=await visit(t,{url,prepare,width:390,height:800});await phone.click('#wSignIn');await fits(phone);await Promise.all([phone.waitForEvent('load'),phone.click('#passIn')]);assert.equal(await account(phone),tag);
 // Nothing is on this phone yet, so the saved work is offered at once.
 phone.on('dialog',d=>d.accept());await phone.locator('#readCloud:enabled').click();await phone.getByText('Loaded. Cloud version 1').waitFor();assert.equal(await phone.inputValue('#brand'),'Slow Kiln');
 // A lost device: a code opens the account and asks for a new passkey.
 const lost=await visit(t,{url,prepare:device()});await lost.click('#skipWelcome');await openMenu(lost);await lost.click('#accountOut summary');await lost.fill('#passCode',codes[3].toLowerCase());await Promise.all([lost.waitForEvent('load'),lost.click('#passUse')]);
 await lost.getByText('You used a backup code').waitFor();assert.equal(await account(lost),tag);await lost.click('#passAdd');await lost.getByText('Passkey added.').waitFor();assert.equal(await lost.locator('#passList li').count(),2);await lost.getByText('7 codes left').waitFor()
});
test('deleting the account signs out and the passkey stops working, and changing your mind changes nothing',async t=>{
 const page=await visit(t,{url,prepare:device(),allow:/404/});await page.click('#skipWelcome');page.on('dialog',d=>d.accept());await openMenu(page);await page.click('#passNew');await page.check('#codeKept');await Promise.all([page.waitForEvent('load'),page.click('#codeDone')]);
 const tag=await account(page);assert.ok(await page.evaluate(tag=>localStorage.getItem('press2:'+tag),tag));
 await openMenu(page);await Promise.all([page.waitForEvent('load'),page.click('#eraseAccount')]);assert.deepEqual(await page.evaluate(tag=>Object.keys(localStorage).filter(k=>k.includes(tag)),tag),[],'nothing stays on the device');assert.equal(await account(page),'');
 await openMenu(page);await page.click('#passIn');await page.getByText('This passkey does not belong to an account here').waitFor();
 await page.evaluate(()=>{const no=async()=>{throw new DOMException('','NotAllowedError')};Object.defineProperty(navigator,'credentials',{value:{create:no,get:no},configurable:true})});
 await page.click('#passNew');await page.getByText('Nothing was changed.').waitFor();assert.ok(await page.isEnabled('#passNew'))
});
test('on OpenAI Sites the account window stays away',async t=>{const page=await visit(t,{user:'someone'});await page.click('#skipWelcome');await page.click('#more summary');assert.equal(await page.isVisible('#accountButton'),false);const guest=await visit(t);assert.equal(await guest.locator('.signIn a').first().getAttribute('href'),'/signin-with-chatgpt?return_to=/')});
