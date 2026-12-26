import {engine} from './helpers.mjs';import {softKey} from '../softkey.mjs';
// Chromium has a real test passkey device. The others get a software one that answers the same browser calls.
export function device(){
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
