# Clickable frontend prototype

Open the root index.html using a static web server (for example, python3 -m http.server from repository root), or deploy the repository root as a static site. CSS and JavaScript live alongside this document.

Seven steps: GitHub login, sample repository selection, connector discovery, Stripe authorization, payment capabilities, diagnostics and demo activation. Redirects are simulated with cancellable asynchronous delays, CSS spinners and reduced-motion support. Reset invalidates any pending simulation. No external services are called, secrets collected or payments processed.

This deliberately dependency-free prototype is a visual and interaction baseline for the planned React application. It is not production authentication or integration code.
