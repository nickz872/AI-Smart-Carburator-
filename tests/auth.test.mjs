import test from "node:test";
import assert from "node:assert/strict";
import {createPkceClient,githubSignIn,finishGithubSignIn} from "../apps/web/auth-adapter.mjs";
test("explicit PKCE settings",()=>{
 const client=createPkceClient((url,key,options)=>({url,key,options}),{url:"https://example.supabase.co",publishableKey:"sb_publishable_fixture"});
 assert.equal(client.options.auth.flowType,"pkce");
 assert.equal(client.options.auth.detectSessionInUrl,false);
 assert.throws(()=>createPkceClient(()=>null,{url:"https://example.supabase.co",publishableKey:"sb_secret_fixture"}),/PUBLISHABLE_KEY_REQUIRED/);
});
test("GitHub redirect and code exchange",async()=>{
 const sdk={auth:{signInWithOAuth:async options=>{assert.equal(options.provider,"github");assert.equal(options.options.redirectTo,"https://example.com/auth/callback.html");return {data:{url:"https://example.supabase.co/auth/v1/authorize"}}},exchangeCodeForSession:async code=>{assert.equal(code,"fixture");return {data:{session:{access_token:"fixture"}}}}}};
 assert.equal(await githubSignIn(sdk,"https://example.com"),"https://example.supabase.co/auth/v1/authorize");
 assert.equal((await finishGithubSignIn(sdk,"fixture")).access_token,"fixture");
 await assert.rejects(finishGithubSignIn(sdk,""),/Missing/);
});
