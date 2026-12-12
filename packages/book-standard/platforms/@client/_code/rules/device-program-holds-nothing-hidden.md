---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Nothing a **device program** receives or keeps holds a **secret** its **user** may not read.
That holds for a **setting** it receives at **run** time and for its data in memory or in storage.

## Why

The user controls the device and can read and change every byte that reaches it,
so what a device program receives or keeps is output to its user as much as an answer
or an artefact is, a setting sent at run time and data in storage included,
and a secret sent there is handed to every user.

## Examples

```ts title="Avoid"
type AppSettings = {
  readonly ordersApiUrl: string;
  readonly paymentsSecretKey: string; // sent to every device
};
```

```ts title="Prefer"
type AppSettings = {
  readonly ordersApiUrl: string;
  readonly paymentsPublishableKey: string;
};
```
