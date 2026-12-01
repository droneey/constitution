---
level: must
fact-type: program-holds-capability
about:
  role: program
  concept: server
with: []
tightens: null
---

Every **server** runs as a twelve-factor process. It serves its protocol itself, leaves its log as a stream, starts each kind of **process** from an **entry file** of its own, and runs **one-off work** in a **one-off process**. Its **process** runs in UTC, never in its **host**'s zone. Every **one-off process** runs from its **server**'s release with the **settings** its **instances** are handed, save a **credential** of its own for its **work**.

## Why

Its host replaces, scales and starts instances and jobs without warning, so a server that logs to a file, needs a web server in front of it, or runs migrations inside an instance's start loses logs, runs only where configured by hand, or repeats work in every sibling. A process in its host's zone gives a different answer on each host — the twelve-factor app.

## Examples

```ts title="Avoid"
// src/root/logger.ts
export const createLogger = (level: Level): Logger =>
  pino({ level }, pino.destination("/var/log/orders/app.log"));   // lost with the instance, fills its disk
```

```ts title="Prefer"
// src/root/logger.ts
export const createLogger = (level: Level): Logger =>
  pino({ level }, pino.destination(1));
```
