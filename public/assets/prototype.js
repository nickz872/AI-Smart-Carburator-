"use strict";
// Prototype only: no external API calls and no real credentials.
const panel=document.querySelector("#panel"),actions=document.querySelector("#actions"),progress=document.querySelector("#progress");
const checks=["Repository access","Connector manifest","HTTPS deployment","Stripe sandbox authorization","Test checkout","Signed event delivery"];
const headings=["Sign in with GitHub","Choose your repository","Discover the connector","Connect Stripe","Configure payments","Run diagnostics","Running"];
const fresh=()=>({step:0,repo:"demo/example-store",domain:"https://example.com",checkout:true,subscriptions:false,busy:false,completed:0,task:"",error:""});
let state=fresh(),generation=0;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const github='<svg class="gh" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>';
function btn(text,fn,cls="primary"){const b=document.createElement("button");b.textContent=text;b.className=cls;b.addEventListener("click",fn);actions.append(b);return b}
function write(selector,text){const el=panel.querySelector(selector);if(el)el.textContent=text}
function step(n){state.step=n;state.error="";render()}
async function transition(label,next){if(state.busy)return;const token=++generation;state.busy=true;state.task=label;render();await wait(850);if(token!==generation)return;state.busy=false;state.task="";step(next)}
function checkRows(){return checks.map((s,i)=>'<div class="line"><span>'+s+'</span><span class="'+(i<state.completed?'success':'muted')+'">'+(i<state.completed?'✓ Simulated pass':state.busy&&i===state.completed?'Testing…':'Pending')+'</span></div>').join("")}
async function diagnose(){if(state.busy)return;const token=++generation;state.busy=true;state.completed=0;render();for(let i=0;i<checks.length;i++){await wait(480);if(token!==generation)return;state.completed=i+1;render()}state.busy=false;render()}
function reset(){generation++;state=fresh();render()}
function render(){
progress.innerHTML=headings.map((_,i)=>'<span class="'+(i<=state.step?'done':'')+'"></span>').join("");progress.setAttribute("aria-label","Step "+(state.step+1)+" of 7");actions.replaceChildren();
if(state.busy&&state.step!==5){panel.innerHTML='<div class="center" role="status"><div class="spinner" aria-hidden="true"></div><h2 id="panel-title"></h2><p>Simulating a secure redirect. No external account is contacted.</p></div>';write("h2",state.task);return}
let body='<div class="screen"><div class="step">Step '+(state.step+1)+' of 7</div><h2 id="panel-title">'+headings[state.step]+'</h2>';
switch(state.step){
case 0:body+='<p>One identity. No additional passwords.</p><div class="provider">'+github+'<div><strong>GitHub</strong><small>Demo developer authentication</small></div></div><p class="mini">This button simulates GitHub sign-in.</p>';break;
case 1:body+='<p>Choose the application to connect. These are sample repositories.</p><label class="field" for="repo">Repository</label><select id="repo"><option>demo/example-store</option><option>demo/membership-app</option><option>demo/digital-products</option></select><label class="field" for="domain">Application HTTPS URL</label><input id="domain" type="url" inputmode="url" autocomplete="off"><p class="error" id="error"></p>';break;
case 2:body+='<p>Our AI will look for a standard connector inside the repository.</p><div class="provider">'+github+'<div><strong id="selected-repo"></strong><small>carburetor.config.json · Example connector</small></div></div><div class="line"><span>Framework</span><span>React (sample)</span></div><div class="line"><span>Connector</span><span class="success">✓ Simulated discovery</span></div><div class="line"><span>Deployment</span><span id="selected-domain"></span></div>';break;
case 3:body+='<p>Link your merchant account without sharing secret API keys.</p><div class="provider"><span class="stripe">stripe</span><div><strong>Stripe Connect</strong><small>Demo merchant authorization</small></div></div><p class="mini">No real Stripe account is connected.</p>';break;
case 4:body+='<p>Choose which payment features this application needs.</p><label class="option"><input type="checkbox" id="checkout"> One-time checkout</label><label class="option"><input type="checkbox" id="subscriptions"> Recurring subscriptions</label><div class="line"><span>Environment</span><span>Sandbox simulation</span></div><p class="error" id="error"></p>';break;
case 5:body+='<p>Simulated end-to-end connection checks.</p>'+(state.busy?'<div class="spinner" role="status" aria-label="Testing"></div>':'')+'<div style="margin-top:20px">'+checkRows()+'</div>';break;
case 6:body='<div class="screen"><div class="center"><div class="running" aria-hidden="true">✓</div><h2 id="panel-title">Running</h2><p class="success">Demo connection complete</p><p>All six simulated checks passed. No live payments are enabled.</p></div><div class="line"><span>Repository</span><span id="selected-repo"></span></div><div class="line"><span>Application</span><span id="selected-domain"></span></div><div class="line"><span>Payment engine</span><span>Stripe · Demo</span></div><div class="line"><span>Capabilities</span><span id="features"></span></div>';break;
}
panel.innerHTML=body+'</div>';write("#error",state.error);write("#selected-repo",state.repo);write("#selected-domain",state.domain);write("#features",[state.checkout?"Checkout":"",state.subscriptions?"Subscriptions":""].filter(Boolean).join(" · "));
if(state.busy)return;
if(state.step>0&&state.step<6)btn("Back",()=>{state.completed=0;step(state.step-1)},"secondary");
switch(state.step){
case 0:btn("Continue with GitHub",()=>transition("Redirecting to GitHub…",1));break;
case 1:{const repo=panel.querySelector("#repo"),domain=panel.querySelector("#domain");repo.value=state.repo;domain.value=state.domain;repo.onchange=()=>state.repo=repo.value;domain.oninput=()=>state.domain=domain.value;btn("Authorize & discover",()=>{try{const u=new URL(state.domain);if(u.protocol!=="https:"||u.username||u.password||u.pathname!=="/"||u.search||u.hash)throw Error();state.domain=u.origin;transition("Discovering connector…",2)}catch{state.error="Enter an HTTPS origin, such as https://example.com.";render()}});break}
case 2:btn("Continue",()=>step(3));break;
case 3:btn("Connect Stripe",()=>transition("Redirecting to Stripe…",4));break;
case 4:{const c=panel.querySelector("#checkout"),s=panel.querySelector("#subscriptions");c.checked=state.checkout;s.checked=state.subscriptions;c.onchange=()=>state.checkout=c.checked;s.onchange=()=>state.subscriptions=s.checked;btn("Continue to testing",()=>{if(!state.checkout&&!state.subscriptions){state.error="Select at least one payment feature.";render();return}state.completed=0;step(5)});break}
case 5:if(state.completed===checks.length)btn("Activate demo",()=>transition("Activating demo…",6));else btn("Run simulated tests",diagnose);break;
case 6:btn("Connect another application",reset);break;
}}
document.querySelector("#reset").addEventListener("click",reset);render();
