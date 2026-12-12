---
level: must
fact-type: code-logs-occurrence
about:
  role: writer
  concept: nest-program
with:
- pino
tightens: null
---

Every **Nest program** logs through the **program**'s **pino instance**.
`NestFactory.create` is given `bufferLogs: true`,
and `app.useLogger(app.get(Logger))` makes the logger of `nestjs-pino` Nest's own;
the pino-http logger of `nestjs-pino` takes the **program**'s **pino instance**
as `logger` by `LoggerModule.forRoot({ pinoHttp: { logger } })`.

## Why

Nest otherwise writes its own records
(its start, its routes, an unhandled error)
through its console logger, past the pipeline,
and `bufferLogs` holds the records of the start until the logger is set.

It builds on `diagnostics-written-through-a-logger`.

## Examples

```ts title="Avoid"
// src/main.ts
const app = await NestFactory.create(RootModule);

app.enableShutdownHooks();
await app.listen(config.port);
```

```ts title="Prefer"
// src/main.ts
const app = await NestFactory.create(RootModule, { bufferLogs: true });

app.useLogger(app.get(Logger));
app.enableShutdownHooks();
await app.listen(config.port);
```
