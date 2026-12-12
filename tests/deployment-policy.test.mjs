import test from "node:test";import assert from "node:assert/strict";
import {scriptPolicyOK,connectPolicyOK,hiddenSourceStatus} from "../scripts/deployment-policy.mjs";
const base="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'";
test("distinguish style inline from script inline",()=>{assert.equal(scriptPolicyOK(base),true);assert.equal(scriptPolicyOK(base.replace("script-src 'self'","script-src 'self' 'unsafe-inline'")),false);assert.equal(scriptPolicyOK(base+"; script-src-elem 'unsafe-inline'"),false);});
test("restrict exact Supabase connection origin",()=>{assert.equal(connectPolicyOK(base,false),true);assert.equal(connectPolicyOK(base,true),false);assert.equal(connectPolicyOK(base.replace("connect-src 'self'","connect-src 'self' https://rhpodcpaggiptpvqqper.supabase.co"),true),true);assert.equal(connectPolicyOK(base.replace("connect-src 'self'","connect-src *"),false),false);});
test("source paths cannot be served",()=>{assert.equal(hiddenSourceStatus(404),true);assert.equal(hiddenSourceStatus(403),false);assert.equal(hiddenSourceStatus(200),false);});
