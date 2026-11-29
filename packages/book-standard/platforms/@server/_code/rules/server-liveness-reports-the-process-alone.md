---
level: must
fact-type: code-makes-decision
about: {role: code, concept: liveness-check}
with: []
tightens: null
---

Every **liveness check** of a **server** reports only whether its **process** still makes progress. It never reaches a **store**, a broker or another system.

## Why

Its host restarts what fails the check, so one that reaches a shared dependency restarts every instance at once when that dependency fails, and a partial outage becomes a full one.

## Examples

```ts title="Avoid"
// src/libs/server-lifecycle/probes.ts
probes.get("/livez", async (c) => {
  await database.query("select 1");   // a store outage restarts every instance at once
  return c.body(null, 204);
});
```

```ts title="Prefer"
// src/libs/server-lifecycle/probes.ts
probes.get("/livez", (c) => c.body(null, 204));
```
