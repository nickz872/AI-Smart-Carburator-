// Browser adapter. Supply the reviewed, pinned Supabase SDK createClient.
export function createPkceClient(createClient,{url,publishableKey}){
 if(typeof createClient!=="function"||!url||!publishableKey)throw Error("AUTH_NOT_CONFIGURED");
 if(!publishableKey.startsWith("sb_publishable_"))throw Error("PUBLISHABLE_KEY_REQUIRED");
 const u=new URL(url);
 if(u.protocol!=="https:"||u.username||u.password||u.pathname!=="/"||u.search||u.hash)throw Error("INVALID_AUTH_ORIGIN");
 return createClient(u.origin,publishableKey,{auth:{flowType:"pkce",detectSessionInUrl:false,persistSession:true,autoRefreshToken:true}});
}
export async function githubSignIn(supabase,origin=window.location.origin){
 const {data,error}=await supabase.auth.signInWithOAuth({provider:"github",options:{redirectTo:origin+"/auth/callback.html",skipBrowserRedirect:true}});
 if(error||!data?.url)throw Error("GitHub sign-in unavailable");
 return data.url;
}
export async function finishGithubSignIn(supabase,code,flowId){
 if(typeof code!=="string"||!code)throw Error("Missing authorization code");
 const {data,error}=await (flowId?supabase.auth.exchangeCodeForSession(code,flowId):supabase.auth.exchangeCodeForSession(code));
 if(error||!data?.session)throw Error("GitHub session unavailable");
 return data.session;
}
