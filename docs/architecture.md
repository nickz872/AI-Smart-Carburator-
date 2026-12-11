# AI Smart Carburator — Architecture v0.1

## Purpose
A configuration-driven SaaS that connects external web applications to Stripe without embedding a full Stripe integration into each application.

## Modules
- Web: React + TypeScript dashboard and onboarding wizard.
- Identity: GitHub-only Supabase authentication; secure sessions.
- Repository: separate GitHub App installation, repository-scoped permissions, manifest discovery and reviewed pull requests.
- Deployment: Vercel HTTPS runtime and preview testing.
- Payments: server-side Stripe Connect and hosted Checkout; direct charges as the initial proposed model.
- Data: Supabase tenant isolation and row-level security.
- Events: verified Stripe webhook intake, idempotency, durable delivery of signed notifications to client applications.
- Diagnostics: deterministic health tests and AI-assisted explanations; AI cannot independently initiate charges or refunds.

## Onboarding states
1. Sign in with GitHub.
2. Authorize selected repositories through the GitHub App.
3. Discover the connector manifest or propose an adapter in a pull request.
4. Authorize Stripe Connect and configure payment capabilities.
5. Review and deploy the adapter, provision server-side application credentials.
6. Run sandbox diagnostics (HTTPS, ownership, auth, Checkout and signed event delivery).
7. Activate production only after merchant readiness and explicit approval.

The frontend must never contain secret keys. Domain ownership and repository access do not prove runtime authorization. Validate endpoint hosts and prevent SSRF, including private networks and redirect targets. Authenticate and authorize all tenant operations on the server. Never treat a browser redirect as payment confirmation. Use separate test/live credentials and explicit revocation.

## Status
Design foundation only. No deployed app, OAuth registration, repository installation, Stripe merchant account, or live transactions are configured by this commit.
