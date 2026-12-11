export function validateManifest(m){
 const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const keys=(x,allowed)=>Object.keys(x).every(k=>allowed.includes(k));
 const path=x=>typeof x==="string"&&x.length<=200&&/^\/(?!\/)[A-Za-z0-9/_-]+$/.test(x);
 if(!plain(m)||!keys(m,["version","application","connector","capabilities"])||m.version!=="1.0"||typeof m.application!=="string"||!m.application.trim()||m.application.length>100||!plain(m.connector)||!keys(m.connector,["health","events"])||!path(m.connector.health)||!path(m.connector.events))throw Error("Invalid connector manifest");
 if(m.capabilities!==undefined&&(!Array.isArray(m.capabilities)||new Set(m.capabilities).size!==m.capabilities.length||m.capabilities.some(c=>!["checkout","subscriptions"].includes(c))))throw Error("Invalid capabilities");
 return {version:m.version,application:m.application.trim(),connector:{health:m.connector.health,events:m.connector.events},capabilities:m.capabilities??[]};
}
