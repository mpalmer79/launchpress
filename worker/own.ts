// The entry for a site of your own. OpenAI Sites uses worker/index.ts, which trusts the owner header Sites sets.
// Here nobody sets it for us, so every request goes through the passkey sign-in first. Built by scripts/own-site.mjs.
import app from './index';
import {guard} from './passkeys.mjs';
const own={fetch:(request:Request,env:Cloudflare.Env)=>guard(request,env,app.fetch)};
export default own;
