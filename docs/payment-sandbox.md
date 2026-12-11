# Sandbox payment vertical slice
Staged SDK-injected payment and webhook modules; no HTTP endpoints or actual transactions. Stripe Connect direct charges, hosted Checkout, USD cards only, merchant-paid Stripe pricing, no platform surcharge.

Before wiring: configure a dedicated test environment, initialize a reviewed pinned Stripe SDK using a verified test key (reject live keys BEFORE any API request), authorize runtime client credentials, load immutable server orders and verified deployment origins. Save the session ID before accepting fulfillment; retry or durably ingest early webhooks. Never treat return redirects as payment confirmation.

Webhook intake requires the raw request body and sandbox Connect signing secret. The atomic store must match account, session ID, order ID, amount, currency, mode and tenant/application scope; deduplicate event ID, lock order and create one durable fulfillment/outbox per order. Acknowledge only after persistence succeeds. The actual DB store and client delivery are not implemented yet. Refunds, disputes, tax, ACH and live activation are out of scope.

Mock fixtures test the adapter's contract, not cryptographic signatures or real database deduplication. Run node --test tests/*.test.mjs.

References: https://docs.stripe.com/connect/saas/tasks/accept-payment ; https://docs.stripe.com/connect/webhooks ; https://docs.stripe.com/connect/direct-charges
