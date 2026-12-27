import {accountTag} from './account.mjs';
// The page itself, the same on OpenAI Sites and on a site of your own.
export const policy="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; media-src blob:; connect-src 'self'; frame-src 'self'; base-uri 'none'; form-action 'self'";
export async function page(request:Request,html:string){
 const tag=await accountTag(request.headers.get('oai-authenticated-user-id'));
 return new Response(html.replace('<meta name=account content="">','<meta name=account content="'+tag+'">'),{headers:{'Content-Type':'text/html; charset=utf-8','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store','Content-Security-Policy':policy}})
}
