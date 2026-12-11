// Requires a configured Supabase JS client using PKCE. Not wired to demo.
export async function githubSignIn(supabase,origin=window.location.origin){
 const {data,error}=await supabase.auth.signInWithOAuth({provider:"github",options:{redirectTo:origin+"/auth/callback.html",skipBrowserRedirect:true}});
 if(error||!data?.url)throw Error("GitHub sign-in unavailable");
 return data.url;
}
export async function finishGithubSignIn(supabase,code){
 if(!code)throw Error("Missing authorization code");
 const {data,error}=await supabase.auth.exchangeCodeForSession(code);
 if(error||!data?.session)throw Error("GitHub session unavailable");
 return data.session;
}
