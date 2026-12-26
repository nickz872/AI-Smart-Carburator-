# Spark infrastructure contribution — integration review

Baseline b3a932911ee4ac8da824b882a25bd5990b468d09. Spark's uploaded infrastructure ZIP contains the audit, two scripts, workflow, proposed patch, reference callback, manifest and recorded evidence. Its 2026-12-12T02:51Z smoke run reported 14 passes, 0 failures, 3 warnings. Its 02:52Z auth run reported 1 pass and 3 failures (disabled provider, localhost Site URL, missing callback). These are third-party reported results, not reruns by ChatGPT.

This proposed change adapts the checks into dependency-free Node scripts rather than importing the Bash files unchanged. The original smoke test's broad pattern reports unsafe-inline from style-src as a script warning and matches connect-src 'self' even if an additional origin is present. Its source check accepts 401/403/410 while reporting 404; the auth check accepts warnings as a passing exit and compares a redirect host using substring matching. The original CI allows auth failures even after the feature is wired. The proposed replacement checks exact origins, uses strict source status checks (404/410 only), separates CSP directives, does not log response bodies from prohibited paths, and fails auth checks when explicitly requested. TLS is validated by HTTPS fetch; certificate expiry-window and dynamic asset enumeration are not yet implemented in this replacement.

Commands:
- node --test tests/deployment-policy.test.mjs
- node scripts/verify-deployment.mjs
- node scripts/verify-deployment.mjs --auth
- node scripts/verify-deployment.mjs --require-auth

Auth checks are configuration probes, not actual login proof. A passing result does not certify payment readiness. No CI workflow is activated yet: review and decide preview/production targeting and schedule first.

The proposed Spark callback and patch are deliberately not applied: inline script conflicts with script-src 'self'; appended allowlist entries break sorted equality; additional browser bundle and generated public configuration are missing. Gemini should deliver external bundled JS using a pinned SDK, exact Supabase origin in connect-src, a sorted allowlist, exact callback redirect and genuine session verification. Use only publishable configuration in public output. No secrets in any repository, including private ones. Stripe return pages belong to the connected client application or sandbox fixture, not necessarily the orchestration app. Keep live payments disabled.

Owner tasks: Nicolas registers OAuth, enables GitHub provider, sets canonical Site URL and exact callback, and decides repository privacy. Gemini builds auth workspace. Claude builds transaction persistence and sandbox routes. Perplexity reviews. This branch changes no provider settings or production code.

## Offline regression checks

Run `node scripts/check-public.mjs` and `node --test tests/*.test.mjs` on Node 24.
The CLI tests read the checked-in HTML, CSS, JavaScript and header configuration.
All HTTP responses are simulated, including HSTS, callback and provider responses.
The static demo can pass the default checks while warning about the missing callback.
The same demo must fail when authentication is required. Combining both flags
runs the full deployment and auth checks. The fixture with an enabled callback
demonstrates the expected checks for a future auth build.

A live HTTP run, a genuine OAuth round trip and the CI activation decision remain separate.
