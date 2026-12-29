import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=['app','writer','fonts','trades','design','drawings','season','words','tongues','templates','sale','basket','extras','catalog','insight','brief','photos','media','presets','products','retouch','ads','sales','music','motion','store','shell','confirm','stories','tryout','board','print','scenes','week','reels','readiness','knowledge','advisor','wizard','home','assistant','studio','cloud','files','passkey','billing','sums','handbook','compose','talk'].map(n=>readFileSync('frontend/'+n+'.js','utf8')).join('\n');
// Runs the real scripts in a mock DOM. `send` stands in for fetch.
export function browser(seed,{account='',storage={},send}={}){
 const el={},document={body:{dataset:{},classList:{add(){},remove(){}}},querySelector:()=>({content:account}),querySelectorAll:()=>[],getElementById:k=>el[k]??={value:'',validity:{valid:true},addEventListener(){},dispatchEvent(){},style:{},options:[],replaceChildren(...args){this.options=args},querySelectorAll(){return[]},querySelector(){return null},setAttribute(){},focus(){},dataset:{},classList:{add(){},remove(){}},firstChild:{style:{}},showModal(){},close(){}}};
 const localStorage={getItem:k=>localStorage[k]??null,setItem:(k,v)=>localStorage[k]=v,removeItem:k=>delete localStorage[k],...storage};
 if(seed)localStorage.press2=seed;
 document.getElementById('idea').value='Sell a hiking guide for families at $19 called Trail Notes.';
 document.getElementById('theme').options=[{value:'Alpine sunset'},{value:'Indigo orbit'},{value:'Citrus studio'}];el.theme.selectedIndex=0;
 const ctx=vm.createContext({document,localStorage,fetch:send,confirm:()=>true,Blob:class{constructor(parts){this.parts=parts}bytes(){return this.parts.flatMap(p=>[...p])}},setTimeout:()=>0,clearTimeout(){},URL,crypto,TextEncoder,btoa,atob,Option:function(t,v){this.value=v}});
 vm.runInContext(source,ctx);
 return {el,localStorage,run:code=>vm.runInContext(code,ctx)}
}
