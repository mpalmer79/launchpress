// A passkey made of plain Web Crypto, for tests. It also runs inside a browser page, so it uses no outside variables.
export async function softKey(alg=-7){
 const bytes=t=>new TextEncoder().encode(t),pack=d=>btoa(String.fromCharCode(...new Uint8Array(d))).replaceAll('+','-').replaceAll('/','_').replaceAll('=',''),sha=async d=>new Uint8Array(await crypto.subtle.digest('SHA-256',d));
 const es=alg===-7,pair=await crypto.subtle.generateKey(es?{name:'ECDSA',namedCurve:'P-256'}:{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256',modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},true,['sign','verify']);
 const raw=crypto.getRandomValues(new Uint8Array(32)),spki=await crypto.subtle.exportKey('spki',pair.publicKey);
 const join=(...parts)=>{const out=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){out.set(p,at);at+=p.length}return out};
 // Web Crypto gives two plain numbers. Real passkeys send DER, where leading zeros go and a high first bit gets one.
 const der=sig=>{const one=p=>{let i=0;while(i<p.length-1&&!p[i])i++;p=p.slice(i);if(p[0]&128)p=join(new Uint8Array([0]),p);return join(new Uint8Array([2,p.length]),p)},body=join(one(sig.slice(0,32)),one(sig.slice(32)));return join(new Uint8Array([48,body.length]),body)};
 const key={id:pack(raw),counter:0,async head(host,flags){const count=new Uint8Array(4);new DataView(count.buffer).setUint32(0,key.counter);return join(await sha(bytes(host)),new Uint8Array([flags]),count)},
 client:(type,challenge,origin,more)=>bytes(JSON.stringify({type,challenge,origin,crossOrigin:false,...more})),
 async create({challenge,origin,host=new URL(origin).hostname,flags=69,client={}}){return {id:key.id,client:pack(key.client('webauthn.create',challenge,origin,client)),data:pack(join(await key.head(host,flags),new Uint8Array(16),new Uint8Array([0,raw.length]),raw)),key:pack(spki),alg}},
 async get({challenge,origin,host=new URL(origin).hostname,flags=5,client={}}){const c=key.client('webauthn.get',challenge,origin,client),data=await key.head(host,flags),sig=new Uint8Array(await crypto.subtle.sign(es?{name:'ECDSA',hash:'SHA-256'}:'RSASSA-PKCS1-v1_5',pair.privateKey,join(data,await sha(c))));return {id:key.id,client:pack(c),data:pack(data),signature:pack(es?der(sig):sig)}}};
 return key
}
