import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {scriptPolicyOK, framePolicyOK, hstsPolicyOK} from "../scripts/deployment-policy.mjs";

const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const configured = new Headers(config.headers[0].headers.map(({key, value}) => [key, value]));

test("the shipped CSP allows the static scripts and denies framing", () => {
  const policy = configured.get("content-security-policy");
  assert.equal(scriptPolicyOK(policy), true);
  assert.equal(framePolicyOK(policy), true);
});

test("script restrictions apply to every script directive", () => {
  const policy = "default-src 'self'; style-src 'self' 'unsafe-inline'";
  assert.equal(scriptPolicyOK(policy), true);
  assert.equal(scriptPolicyOK(policy + "; script-src-attr 'none'"), true);
  for (const directive of ["script-src", "script-src-elem", "script-src-attr"]) {
    for (const extra of ["https://example.org", "'UNSAFE-INLINE'", "'unsafe-eval'", "*"]) {
      assert.equal(scriptPolicyOK(policy + "; " + directive + " 'self' " + extra), false);
    }
  }
});

test("only the effective frame-ancestors directive counts", () => {
  assert.equal(framePolicyOK("FRAME-ANCESTORS   'none'"), true);
  assert.equal(framePolicyOK("frame-ancestors 'self'; frame-ancestors 'none'"), false);
  assert.equal(framePolicyOK("default-src 'none'"), false);
});

test("HSTS requires a single complete max-age directive of at least one year", () => {
  for (const header of ["max-age=31536000", "includeSubDomains; max-age = 63072000"]) {
    assert.equal(hstsPolicyOK(header), true);
  }
  for (const header of [null, "max-age=100", "max-age=31536000x", "x-max-age=31536000", "max-age=0; max-age=31536000"]) {
    assert.equal(hstsPolicyOK(header), false);
  }
});
