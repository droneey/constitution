---
level: must
fact-type: code-makes-decision
about: {role: code, concept: liveness-check}
with: [messages]
tightens: null
---

Every **liveness check** of a **server** that consumes **messages** reports whether its **message consumer**'s **loop** still turns. It never reports only whether the **process** answers, and the **loop** turns when it took, settled or waited for a **message**, or retried its connection to the **message broker**, or stood paused while the **server**'s **readiness check** failed or, where the **server** has none, while the **server** could not serve, within a bound the project sets.

## Why

A message consumer whose loop hangs still answers a probe of the process, and holds its messages unsettled while its host sees nothing wrong.

## Examples

```ts title="Avoid"
// src/libs/server-lifecycle/probes.ts
probes.get("/livez", (c) => c.body(null, 204));   // answers while the consumer's loop hangs
```

```ts title="Prefer"
// src/libs/server-lifecycle/probes.ts
probes.get("/livez", (c) => c.body(null, consumerHeartbeat.checkIsTurning() ? 204 : 503));

// src/libs/server-lifecycle/loop-heartbeat.ts
export const createLoopHeartbeat = (boundMs: number): LoopHeartbeat => {
  let lastTurnAt = performance.now();

  return {
    recordTurn: () => {
      lastTurnAt = performance.now();
    },
    checkIsTurning: () => performance.now() - lastTurnAt < boundMs,
  };
};
```
