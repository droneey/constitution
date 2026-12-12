---
level: should
fact-type: code-uses-value
about:
  role: code
  concept: probe
with: []
tightens: null
---

Every **server** serves its **probes** on an **address** its **host** reaches
and its public callers do not.

## Why

A probe on the public address is open to every caller,
who learns when instances fail and can spend the server's work on checks.

## Examples

```ts title="Avoid"
// src/root/listeners.ts
export const openListeners = (api: Hono, config: ListenerConfig): void => {
  api.get("/readyz", (c) => c.body(null, 204));   // open to every public caller
  serve({ fetch: api.fetch, port: config.publicPort });
};
```

```ts title="Prefer"
// src/root/listeners.ts
export const openListeners = (api: Hono, probes: Hono, config: ListenerConfig): void => {
  serve({ fetch: api.fetch, port: config.publicPort });
  serve({ fetch: probes.fetch, port: config.probePort });
};
```
