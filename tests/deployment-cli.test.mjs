import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = "https://ai-smart-carburetor.vercel.app";
const auth = "https://rhpodcpaggiptpvqqper.supabase.co";
const read = file => readFile(new URL("../" + file, import.meta.url), "utf8");
const config = JSON.parse(await read("vercel.json"));
const files = new Map([
  ["/", ["text/html", await read("public/index.html")]],
  ["/assets/prototype.css", ["text/css", await read("public/assets/prototype.css")]],
  ["/assets/prototype.js", ["text/javascript", await read("public/assets/prototype.js")]]
]);

// Exercise the actual CLI and its exit status with in-memory responses. Never
// send HTTP traffic or use a real OAuth session during an offline test.
let invocation = 0;
async function run(t, args, {wired = false, missingRoot = false, invalidPolicy = false} = {}) {
  const previousArgs = process.argv;
  const previousExit = process.exitCode;
  const calls = [];
  const logs = [];
  t.mock.method(console, "log", (...parts) => logs.push(parts.join(" ")));
  t.mock.method(globalThis, "fetch", async (input, options) => {
    calls.push({url: input, redirect: options.redirect});
    const {origin, pathname} = new URL(input);
    if (input === app.replace("https:", "http:") + "/") return Response.redirect(app, 308);
    if (origin === auth) {
      if (pathname === "/auth/v1/health") return new Response(null, {status: 401});
      if (pathname === "/auth/v1/authorize") return Response.redirect("https://github.com/login/oauth/authorize");
      if (pathname === "/auth/v1/callback") return Response.redirect(app);
    }
    if (origin === app && pathname === "/auth/callback.html" && wired) {
      return new Response("<html></html>", {headers: {"content-type": "text/html"}});
    }
    if (origin === app && files.has(pathname)) {
      if (pathname === "/" && missingRoot) throw Error("offline fixture");
      const headers = new Headers(config.headers[0].headers.map(({key, value}) => [key, value]));
      const [type, content] = files.get(pathname);
      headers.set("content-type", type + "; charset=utf-8");
      headers.set("strict-transport-security", invalidPolicy ? "max-age=0" : "max-age=31536000");
      if (wired) {
        headers.set("content-security-policy", headers.get("content-security-policy")
          .replace("connect-src 'self'", "connect-src 'self' " + auth));
      }
      return new Response(content, {headers});
    }
    return new Response("Missing", {status:404});
  });
  try {
    process.argv = ["node", "scripts/verify-deployment.mjs", ...args];
    await import("../scripts/verify-deployment.mjs?fixture=" + ++invocation);
    assert.ok(calls.every(call => call.redirect === "manual"));
    return {code:process.exitCode, logs, urls:calls.map(call => call.url)};
  } finally {
    process.argv = previousArgs;
    process.exitCode = previousExit;
    t.mock.restoreAll();
  }
}

test("the static demo warns about its unconfigured callback without contacting auth", async t => {
  const {code, logs, urls} = await run(t, []);
  assert.equal(code, 0);
  assert.ok(logs.includes("WARN callback page available"));
  assert.ok(urls.every(url => !url.startsWith(auth)));
});

test("required auth fails on the existing static-only app", async t => {
  const {code, logs} = await run(t, ["--require-auth"]);
  assert.equal(code, 1);
  assert.ok(logs.includes("FAIL connect CSP"));
  assert.ok(logs.includes("FAIL callback HTML exists"));
});

test("configured fixture runs the callback once with required auth", async t => {
  const {code, urls} = await run(t, ["--require-auth"], {wired:true});
  assert.equal(code, 0);
  assert.equal(urls.filter(url => url === app + "/auth/callback.html").length, 1);
});

test("both flags still enforce the full deployment checks", async t => {
  const {code, logs} = await run(t, ["--auth", "--require-auth"], {wired:true, invalidPolicy:true});
  assert.equal(code, 1);
  assert.ok(logs.includes("FAIL HSTS"));
});

test("auth-only mode detects the missing callback", async t => {
  const {code, urls} = await run(t, ["--auth"]);
  assert.equal(code, 1);
  assert.ok(!urls.includes(app + "/"));
});

test("root fetch failure has a nonzero exit and a summary", async t => {
  const {code, logs} = await run(t, [], {missingRoot:true});
  assert.equal(code, 1);
  assert.ok(logs.includes("FAIL HTTPS root reachable"));
  assert.match(logs.at(-1), /1 failed/);
});
