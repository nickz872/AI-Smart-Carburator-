import {readdir,lstat,readFile} from "node:fs/promises";
import {join} from "node:path";
import assert from "node:assert/strict";
const allowed=["assets/prototype.css","assets/prototype.js","index.html"];
async function walk(dir,prefix=""){
 const files=[];
 for(const name of await readdir(dir)){
  const file=join(dir,name),rel=prefix+name,s=await lstat(file);
  assert.ok(!s.isSymbolicLink(),"Public symlink prohibited: "+rel);
  if(s.isDirectory())files.push(...await walk(file,rel+"/"));
  else {assert.ok(s.isFile(),"Unexpected entry: "+rel);files.push(rel);}
 }
 return files;
}
assert.deepEqual((await walk("public")).sort(),allowed);
const config=JSON.parse(await readFile("vercel.json","utf8"));
assert.equal(config.outputDirectory,"public");
const html=await readFile("public/index.html","utf8");
for(const file of allowed.filter(x=>x.startsWith("assets/")))assert.ok(html.includes("./"+file),"Missing asset: "+file);
console.log("Public output allowlist verified: "+allowed.join(", "));
