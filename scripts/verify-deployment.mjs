// Adapted from Spark's infrastructure package. Fixed, project-owned targets only.
import {scriptPolicyOK,connectPolicyOK,hiddenSourceStatus} from "./deployment-policy.mjs";
const app="https://ai-smart-carburetor.vercel.app", supabase="https://rhpodcpaggiptpvqqper.supabase.co";
const args=process.argv.slice(2);
if(args.some(x=>!["--auth","--require-auth"].includes(x))){console.error("Usage: node scripts/verify-deployment.mjs [--auth] [--require-auth]");process.exit(2);}
const requireAuth=args.includes("--require-auth"), authOnly=args.includes("--auth");
let passed=0,failed=0,warnings=0;
function result(label,ok,optional=false){if(ok){passed++;console.log("PASS",label);}else if(optional){warnings++;console.log("WARN",label);}else{failed++;console.log("FAIL",label);}}
async function get(url){return fetch(url,{redirect:"manual",signal:AbortSignal.timeout(12000)});}
async function check(label,fn,optional=false){try{result(label,await fn(),optional);}catch{result(label,false,optional);}}
function exactOrigin(location,expected){try{return new URL(location).origin===expected;}catch{return false;}}
async function appChecks(){
 await check("HTTP redirects to exact HTTPS origin",async()=>{const r=await get(app.replace("https:","http:")+"/");return [301,302,307,308].includes(r.status)&&exactOrigin(r.headers.get("location"),app);});
 let root;
 try{root=await get(app+"/");}catch{result("HTTPS root reachable",false);return;}
 const html=await root.text();
 result("HTTPS root and document marker",root.status===200&&root.headers.get("content-type")?.startsWith("text/html")&&html.includes("AI Smart Carburetor"));
 for(const [path,type] of [["/assets/prototype.css","text/css"],["/assets/prototype.js","javascript"]]){
  await check("asset "+path,async()=>{const r=await get(app+path);return r.status===200&&(r.headers.get("content-type")??"").includes(type)&&(await r.text()).length>=100;});
 }
 const h=root.headers,csp=h.get("content-security-policy")??"";
 result("script CSP",scriptPolicyOK(csp));
 result("connect CSP",connectPolicyOK(csp,requireAuth));
 result("frame ancestors denied",csp.split(";").some(d=>d.trim()==="frame-ancestors 'none'"));
 result("HSTS",Number(h.get("strict-transport-security")?.match(/max-age=(\d+)/i)?.[1]??0)>=31536000);
 result("nosniff",h.get("x-content-type-options")?.toLowerCase()==="nosniff");
 result("frame options",h.get("x-frame-options")?.toUpperCase()==="DENY");
 result("referrer policy",h.get("referrer-policy")==="no-referrer");
 const paths=["/database/schema.sql","/docs/setup-gates.md","/docs/security-hardening.md","/docs/architecture.md","/docs/payment-sandbox.md","/docs/mvp-user-journey.md","/services/payment/checkout.mjs","/services/payment/webhook.mjs","/services/identity/verify-user.mjs","/services/core/readiness.mjs","/services/core/manifest.mjs","/apps/web/auth-adapter.mjs","/packages/connector/manifest.schema.json","/packages/connector/carburetor.config.example.json","/tests/payment.test.mjs","/tests/auth.test.mjs","/scripts/check-public.mjs","/vercel.json","/package.json","/package-lock.json","/README.md","/.env","/.env.example","/.env.local","/.env.production","/.git/config","/.git/HEAD"];
 for(const p of paths)await check("source not served: "+p,async()=>{const r=await get(app+p);await r.body?.cancel();return hiddenSourceStatus(r.status);});
 await check("unknown path returns clean 404",async()=>{const r=await get(app+"/__carburetor_missing_smoke_path__");return r.status===404&&!/node_modules|\/vercel\/path0|at Object\.|stack trace|webpack/i.test(await r.text());});
 await check("callback page available",async()=>{const r=await get(app+"/auth/callback.html");return r.status===200&&(r.headers.get("content-type")??"").startsWith("text/html");},!requireAuth);
}
async function authChecks(){
 await check("Supabase auth reachable",async()=>[200,401].includes((await get(supabase+"/auth/v1/health")).status));
 await check("GitHub provider redirects to GitHub",async()=>{const r=await get(supabase+"/auth/v1/authorize?provider=github");return [302,303].includes(r.status)&&exactOrigin(r.headers.get("location"),"https://github.com");});
 await check("auth error redirect returns to canonical site",async()=>{const r=await get(supabase+"/auth/v1/callback?error=access_denied&error_description=probe&state=probe");return [302,303].includes(r.status)&&exactOrigin(r.headers.get("location"),app);});
 await check("callback HTML exists",async()=>{const r=await get(app+"/auth/callback.html");return r.status===200&&(r.headers.get("content-type")??"").startsWith("text/html");});
 console.log("Configuration probes only: a genuine user OAuth round trip is still required.");
}
if(!authOnly)await appChecks();
if(authOnly||requireAuth)await authChecks();
console.log("Summary:",passed,"passed,",failed,"failed,",warnings,"warnings");
process.exitCode=failed?1:0;
