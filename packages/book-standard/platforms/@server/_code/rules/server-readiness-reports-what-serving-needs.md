---
level: must
fact-type: code-makes-decision
about:
  role: code
  concept: readiness-check
with: []
tightens: null
---

Every **server** offers liveness and readiness probes that each report only what their name says. Its **liveness check** reports only whether the **process** still makes progress, and never reaches a **store**, a broker or another system. For a **server** that consumes messages, that progress is its message consumer's **loop** turning within a bound the project sets. Every **loop** a **liveness check** reports makes progress when it takes, settles or waits for **work**, retries its connection to another system, or stands paused while the **server** cannot serve. Where its **host** routes by one, its **readiness check** fails until the **server** has started and from the moment it is told to stop. It also fails while a **required system** stays out of reach: from the **server**'s start until it first reaches that system, and after that past a **timeout** and a count of **failures** the project sets above that system's usual spikes. A **required system** out of reach at the start never makes the start fail. Every message consumer takes messages only while the **server** can serve, and pauses while it cannot.

## Why

The host restarts what fails liveness and routes only to what passes readiness. A liveness check that reaches a shared dependency restarts every instance at once, a hung consumer loop still answers a probe of the process, a loop that counts only work taken fails on an idle queue or an outage of another system, and a readiness check that fails on one blip takes every instance out together — Kubernetes liveness and readiness probes.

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
