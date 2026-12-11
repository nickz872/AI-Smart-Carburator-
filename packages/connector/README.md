# Universal connector

The manifest is a non-secret declaration checked into each client repository as `carburetor.config.json`. Its paths are relative to a separately verified deployment origin. Discover it from an authorized repository and validate against manifest.schema.json; never execute repository code merely to discover settings.

The client needs a server-side adapter for authenticated Checkout requests and signed payment-event handling. Credentials are provisioned separately at runtime. The manifest is not authorization and does not activate payments. The example is illustrative, not a functioning connector.
