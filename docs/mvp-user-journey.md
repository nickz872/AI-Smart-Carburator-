# MVP user journey and 60-minute development timebox

This is a development plan, not a guarantee or evidence of a live integration. The existing static prototype and Vercel deployment are the starting point. Keep the UI and its spinner; implement one vertical sandbox slice before refactoring the frontend.

## User journey
1. GitHub-only sign-in through Supabase Auth.
2. Separately authorize a repository-scoped GitHub App, then select one repository.
3. Read and validate carburetor.config.json at a known commit. Never execute discovered code.
4. Confirm an approved HTTPS deployment origin.
5. Authorize Stripe Connect in test mode; select one-time checkout first.
6. Review connector compatibility. If no compatible adapter exists, stop with actionable instructions; generated pull requests are a later increment.
7. Provision an application-specific server credential; never put it in GitHub or frontend code.
8. Run deterministic diagnostics with spinner and persisted per-check results.
9. Create a sandbox Checkout session, verify Stripe's signed webhook, persist event idempotently, and verify signed delivery or authenticated retrieval by the client adapter.
10. Show Running (sandbox) only after all required checks pass. Dashboard shows connection status, test activity and illustrative savings. Live activation is separately approved and gated.

## Architecture
One modular application, not separate microservices. Vercel hosts UI and selected server API routes; Supabase provides Auth and Postgres. Do not duplicate the same API in Vercel and Supabase. Stripe is the payment engine; GitHub provides repository authorization and source discovery. AI is advisory, not a financial authority.

```mermaid
flowchart TD
  U[Merchant dashboard] --> API[Authenticated orchestration API]
  API --> ID[Identity and tenant authorization]
  API --> R[Repository discovery]
  API --> C[Connector configuration]
  API --> P[Payment orchestration]
  API --> D[Diagnostics state machine]
  API --> S[Savings calculator]
  D --> R
  D --> C
  D --> P
  R --> G[GitHub App]
  ID --> DB[(Supabase Auth and Postgres)]
  C --> DB
  D --> DB
  P --> ST[Stripe Connect and Checkout]
  ST --> E[Verified webhook intake]
  E --> DB
  E --> O[Durable event delivery]
  O --> A[Client server adapter]
  A --> P
  AI[AI advisory assistant] -. explains results .-> D
```

## Proposed interfaces
| Module | Contract |
| --- | --- |
| Identity | Require authenticated user and tenant membership on every merchant endpoint |
| Repository | List authorized repositories and read manifest at a specific commit |
| Connector | Validate manifest; bind verified HTTPS origin; issue revocable scoped server credentials |
| Payment | Create sandbox Checkout from trusted product/order config; use idempotency keys and connected-account scope |
| Events | Verify raw Stripe signature; deduplicate event ID per environment/account; persist status and delivery job |
| Diagnostics | Persist individual results; no fake passes in real mode; report errors and retry safely |
| Savings | Pure calculator using configurable rates and explicit assumptions |
| AI | Explain errors and propose reviewed changes; no charge/refund/activation authority |

Suggested DB: tenants, tenant_memberships, applications, github_installations, merchant_connections, payment_orders, payment_events, event_deliveries, diagnostic_runs. Apply RLS and server-side authorization; store secrets in a secure server-side store, never public tables. Keep test and live credentials isolated. Webhooks need raw bodies; merchant and runtime client identities are distinct. Validate URLs, block private/loopback/link-local IPs and disallow redirects for outbound diagnostics; implement appropriate DNS rebinding defenses before arbitrary host probing.

## Development order (timebox, not promised completion)
| Minutes | Deliverable | Exit condition |
| --- | --- | --- |
| 0–10 | Lock contracts, verify credentials and environments, wire GitHub-only Auth | Genuine session works; missing credentials are reported |
| 10–20 | Tenant schema, repository installation and manifest read | Authorized sample repository and validated manifest, or blocked state |
| 20–35 | Stripe test connection and one-time Checkout | Test session for approved merchant and trusted amount |
| 35–45 | Signed webhook, event deduplication and client adapter | Verified sandbox event reaches fixture; duplicates do not fulfill twice |
| 45–55 | Bind UI and spinner to backend states, display savings estimate | Genuine status, failure path, retry and reset |
| 55–60 | Deploy and smoke test | Confirm build, sandbox checks and record outstanding blockers |

Defer subscriptions, generated pull requests, real-time AI, paid plans, automatic ACH routing, arbitrary remote diagnostics, and production payment activation until the sandbox path is verified. If credentials or authorization are missing, keep demo mode clearly labeled; do not present a simulated test as real.

## Definition of done
- GitHub-only session and repository-specific permission are tested.
- Two tenants cannot read or change each other's records.
- One sandbox Checkout completes; verified webhook is processed once despite repeat delivery.
- Client fixture receives or retrieves authenticated payment status.
- Failed verification cannot advance the wizard to Running.
- Deployment serves the tested commit over HTTPS.
- Live payment activation remains disabled.
