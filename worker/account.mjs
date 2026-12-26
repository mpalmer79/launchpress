// Opaque per-user tag. The page carries it so browser storage and API calls stay tied to one account.
export async function accountTag(owner){
 if(!owner)return '';
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('launchpress:'+owner));
 return [...new Uint8Array(hash).slice(0,12)].map(b=>b.toString(16).padStart(2,'0')).join('')
}
// Something the person can be told about, with the status to answer.
export class Refused extends Error{constructor(status,message='',code=''){super(message);this.status=status;this.code=code}}
