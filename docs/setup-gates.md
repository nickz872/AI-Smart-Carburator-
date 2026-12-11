# Phase 1 setup gates
Existing frontend remains demo-only. No protected API routes exposed. Auth adapter is not yet wired to a callback page or client SDK.
1. Create/select a dedicated Supabase project after any required billing approval. Do not repurpose unrelated projects.
2. Create GitHub OAuth App and enter credentials in Supabase Auth. Disable all other providers and anonymous login, restrict callback URLs, wire pinned SDK with PKCE and test sign-in/out.
3. Review and apply database/schema.sql. Test two-tenant isolation and run advisors. Tenant creation and writes require server-side authorization; no browser writes granted.
4. Register separate GitHub App with read-only contents and repository metadata. Install on selected test repository and check repository authorization before manifest retrieval.
5. Configure Stripe Connect sandbox only after account setup verified. No live payments or arbitrary remote URL fetching.
Run node --test tests/core.test.mjs. Savings estimates are illustrative. Readiness requires trusted backend evidence.
