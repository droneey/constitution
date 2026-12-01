---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: served-configuration
with:
- client
tightens: null
---

Every **served configuration** that a **server** sends a **device program** holds only the keys the **server** picks for it one by one. Each is copied by **name** from the **server**'s **configuration**, never the **configuration** whole, and a **type** alone, erased before the **run**, picks none.

## Why

A key the server's configuration gains later, a secret among them, would otherwise reach every device program without anyone choosing to send it.

## Examples

```ts title="Avoid"
// src/presentation/bindings/queries/app-config.ts
export const serveAppConfig = (config: AppConfig): Handler => (c) =>
  c.json(config);   // a key added later, a secret among them, ships too
```

```ts title="Prefer"
// src/presentation/bindings/queries/app-config.ts
const convertToPublicAppConfig = (config: AppConfig): PublicAppConfig => ({
  apiBaseUrl: config.apiBaseUrl,
  checkoutPublishableKey: config.checkoutPublishableKey,
});

export const serveAppConfig = (config: AppConfig): Handler => (c) =>
  c.json(convertToPublicAppConfig(config));
```
