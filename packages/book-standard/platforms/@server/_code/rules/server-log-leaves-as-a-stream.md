---
level: must
fact-type: diagnostic-written-through-artefact
about: {role: diagnostic, concept: log}
with: [observability]
tightens: null
---

Every **log** of a **server** leaves it as a stream, never as a file inside its **instance**. Its **logging facade** writes its **log records** to **standard output** or **standard error**, or to a collector over the **network**.

## Why

Its host gathers every instance's stream in one place, while a file inside an instance is lost when the instance is replaced and fills its disk until then.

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
