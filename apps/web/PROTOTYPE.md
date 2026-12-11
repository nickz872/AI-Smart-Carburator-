# Clickable frontend prototype

Serve only the public directory: `python3 -m http.server --directory public 8000`. Vercel uses the explicit public output directory and checks the file allowlist at build. All operations remain simulated. The auth adapter is a separate staged source module, not part of the public demo.
