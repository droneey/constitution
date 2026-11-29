---
level: must
fact-type: attempt-waits-for-duration
about: {role: attempt, concept: retry}
with: []
tightens: retry-waits-by-backoff-or-the-asked-delay
---

Every ky instance that makes **retries** sets `retry.jitter`, so its backoff is spread at random.

## Why

Ky's backoff has no random spread unless `jitter` is set (ky's readme), so the clients a failure hit retry all together and keep the server down.

## Examples

```ts title="Avoid"
// src/root/http.ts
export const createCatalogueHttp = (config: Config): KyInstance =>
  ky.create({ prefixUrl: config.catalogueUrl, retry: { limit: 3 } });
```

```ts title="Prefer"
// src/root/http.ts
export const createCatalogueHttp = (config: Config): KyInstance =>
  ky.create({ prefixUrl: config.catalogueUrl, retry: { limit: 3, jitter: true } });
```
