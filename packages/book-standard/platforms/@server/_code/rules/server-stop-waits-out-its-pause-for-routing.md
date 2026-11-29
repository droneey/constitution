---
level: must
fact-type: code-runs-work
about: {role: runner, concept: server}
with: []
tightens: stopping-program-takes-work-until-unrouted
---

When told to stop, every **server** keeps its **listener** open and answering until its **pause for routing** has passed or it is told to stop again. The project sets the pause above the time its routers take to let it go, and a pause its **host** spends before it signals the **server** counts toward it.

## Why

A host takes an instance out of routing and signals it at nearly the same moment, and no server can see when the last router has let it go, so one that closes its listener at once refuses requests already on their way to it.

## Examples

```ts title="Avoid"
// src/libs/server-lifecycle/stop.ts
export const stopServer = async (server: RunningServer): Promise<void> => {
  server.readiness.markStopping();
  await server.closeListeners();   // refuses requests already on their way
  await server.releaseParts();
};
```

```ts title="Prefer"
// src/libs/server-lifecycle/stop.ts
import { setTimeout } from "node:timers/promises";

export const stopServer = async (server: RunningServer, pauseForRoutingMs: number): Promise<void> => {
  server.readiness.markStopping();
  await setTimeout(pauseForRoutingMs);
  await server.closeListeners();
  await server.releaseParts();
};
```
