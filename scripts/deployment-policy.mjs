function parseCsp(value){
 const directives=new Map();
 for(const clause of (value??"").split(";")){const [name,...tokens]=clause.trim().split(/\s+/);if(name&&!directives.has(name.toLowerCase()))directives.set(name.toLowerCase(),tokens);}
 return directives;
}
export function scriptPolicyOK(value){
 const d=parseCsp(value);
 const scripts=d.get("script-src")??d.get("default-src")??[];
 const elements=d.get("script-src-elem")??scripts;
 // This static app serves only its own scripts. An explicit directive must
 // preserve that restriction, including when it overrides default-src.
 const attrs=d.get("script-src-attr");
 const onlySelf=tokens=>tokens.length>0&&tokens.every(t=>t.toLowerCase()==="'self'");
 return onlySelf(scripts)&&onlySelf(elements)&&
   (!attrs||attrs.every(t=>["'none'","'self'"].includes(t.toLowerCase())));
}
export function framePolicyOK(value){
 const ancestors=parseCsp(value).get("frame-ancestors");
 return ancestors?.length===1&&ancestors[0].toLowerCase()==="'none'";
}
export function hstsPolicyOK(value){
 const ages=(value??"").split(";").map(piece=>piece.trim()).filter(piece=>/^max-age\b/i.test(piece));
 if(ages.length!==1)return false;
 const match=/^max-age\s*=\s*(\d+)$/i.exec(ages[0]);
 return !!match&&Number.isSafeInteger(Number(match[1]))&&Number(match[1])>=31536000;
}
export function connectPolicyOK(value,authRequired){
 const d=parseCsp(value);const connect=d.get("connect-src")??d.get("default-src")??[];
 return connect.includes("'self'")&&connect.every(x=>["'self'","https://rhpodcpaggiptpvqqper.supabase.co"].includes(x))&&(!authRequired||connect.includes("https://rhpodcpaggiptpvqqper.supabase.co"));
}
export function hiddenSourceStatus(status){return status===404||status===410;}
