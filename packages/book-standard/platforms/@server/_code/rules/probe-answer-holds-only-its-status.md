---
level: must
fact-type: artefact-conveys-meaning
about:
  role: artefact
  concept: probe
with:
- http
tightens: null
---

Every **probe** a **server** serves over HTTP answers with its **status** code.
Its **answer**'s **message body** names no version, no **dependency** and no **error**.

## Why

A probe is reached by whoever reaches its address, and a version,
a dependency's name or an error tells an attacker what to aim at.

## Examples

```ts title="Avoid"
// src/libs/server-lifecycle/probes.ts
probes.get("/readyz", (c) =>
  c.json(
    { release, database: "postgres 16.4", error: lastFailure?.message },   // tells an attacker what to aim at
    checkIsReady(server.state(), readinessPolicy) ? 200 : 503,
  ));
```

```ts title="Prefer"
// src/libs/server-lifecycle/probes.ts
probes.get("/readyz", (c) => c.body(null, checkIsReady(server.state(), readinessPolicy) ? 204 : 503));
```
