---
level: must
fact-type: code-makes-decision
about: {role: code, concept: readiness-check}
with: []
tightens: null
---

Where its **host** routes by one, every **server**'s **readiness check** fails while the **server** cannot serve, and passes otherwise. It fails until the **server** has started, from the moment it is told to stop, and while a **required system** stays out of reach: from the **server**'s start until the **server** first reaches it, and after that past a **timeout** and a count of **failures** the project sets above that system's usual spikes.

## Why

The host routes work only to a ready instance, so an instance that cannot serve leaves rotation without a restart and returns when it can, while a check that failed on one blip of a system every instance shares would take them all out at once.

## Examples

```ts title="Avoid"
// src/libs/server-lifecycle/probes.ts
probes.get("/readyz", async (c) => {
  const isReachable = await database.ping();   // one blip takes every instance out; ready while stopping

  return c.body(null, isReachable ? 204 : 503);
});
```

```ts title="Prefer"
// src/libs/server-lifecycle/probes.ts
probes.get("/readyz", (c) => c.body(null, checkIsReady(server.state(), readinessPolicy) ? 204 : 503));

// src/libs/server-lifecycle/readiness.ts
export const checkIsReady = (state: ServerState, policy: ReadinessPolicy): boolean =>
  state.phase === ServerPhase.Serving &&
  state.requiredSystems.every((system) => system.failuresInARow < policy.failuresBeforeUnready);
```
