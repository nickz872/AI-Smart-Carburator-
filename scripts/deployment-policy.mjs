function parseCsp(value){
 const directives=new Map();
 for(const clause of (value??"").split(";")){const [name,...tokens]=clause.trim().split(/\s+/);if(name&&!directives.has(name.toLowerCase()))directives.set(name.toLowerCase(),tokens);}
 return directives;
}
export function scriptPolicyOK(value){
 const d=parseCsp(value);
 const scripts=d.get("script-src")??d.get("default-src")??[];
 const elements=d.get("script-src-elem")??scripts;
 const attrs=d.get("script-src-attr")??scripts;
 const unsafe=x=>x.some(t=>["'unsafe-inline'","'unsafe-eval'","*"].includes(t));
 return scripts.includes("'self'")&&elements.includes("'self'")&&!unsafe(scripts)&&!unsafe(elements)&&!unsafe(attrs);
}
export function connectPolicyOK(value,authRequired){
 const d=parseCsp(value);const connect=d.get("connect-src")??d.get("default-src")??[];
 return connect.includes("'self'")&&connect.every(x=>["'self'","https://rhpodcpaggiptpvqqper.supabase.co"].includes(x))&&(!authRequired||connect.includes("https://rhpodcpaggiptpvqqper.supabase.co"));
}
export function hiddenSourceStatus(status){return status===404||status===410;}
