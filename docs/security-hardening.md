# Public surface and PKCE hardening

Only public/index.html and public/assets/prototype.{css,js} are deployed as static assets. The build checks an exact allowlist and rejects symlinks. Vercel config explicitly sets outputDirectory to public. Previous immutable deployment URLs and public GitHub source are not made private by this change. Review historical deployments and repository visibility separately; never commit secrets.

The demo has restrictive CSP and no external calls. When real auth is wired, expand connect-src only to the selected Supabase project and add the exact callback page to the allowlist. The staged auth adapter explicitly initializes PKCE and disables automatic URL exchange to avoid double exchange. Register exact callback URLs, use the same browser storage and reviewed pinned SDK for the exchange, and validate the actual session. No live auth or payment capability is enabled by this commit.

Verify deployment root and assets return 200; database/schema.sql, services/payment/checkout.mjs, .env.example, docs/setup-gates.md and old apps/web/prototype.js return 404. Run node --test tests/*.test.mjs for mock fixtures. A READY build is not an independent HTTP or browser test.
