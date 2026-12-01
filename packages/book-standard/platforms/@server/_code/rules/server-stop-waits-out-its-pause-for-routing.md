---
level: must
fact-type: code-runs-work
about:
  role: runner
  concept: server
with: []
tightens: stopping-program-ends-its-work-in-flight
---

Every **server** stops gracefully. When told to stop, it keeps its **listener** open and answering until its **pause for routing** has passed or it is told to stop again. The project sets the pause above the time its routers take to let it go, and a pause its **host** spends before it signals the **server** counts toward it. The stop signal reaches the **server**'s own **process** with no wrapper between them, save one that forwards every signal and waits for the process to exit. Once its stop begins, the **server** closes each kept connection after the **answer** in flight on it: HTTP/1.1 by `Connection: close`, HTTP/2 by `GOAWAY`, and a WebSocket or an **event** stream by its protocol's close.

## Why

A host takes an instance out of routing and signals it at nearly the same moment, so a server that closes at once refuses requests already on their way to it. A signal a wrapper swallows never starts the clean stop, and a caller on a kept connection keeps sending to an instance that is leaving — graceful shutdown in the twelve-factor app (disposability).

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
