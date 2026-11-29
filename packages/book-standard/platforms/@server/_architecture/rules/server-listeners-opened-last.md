---
level: must
fact-type: value-built-by-code
about: {role: builder, concept: composition-root}
with: []
tightens: composition-root-assembles-the-program
---

The **composition root** opens a **server**'s **listeners** and consumers of messages last, only once every part they use is built.

## Why

Work taken before the parts it uses are ready fails, though nothing is wrong with it.

## Examples

```ts title="Avoid"
// src/root/run-server.ts
export const runServer = (config: Config): void => {
  const api = new Hono();

  serve({ fetch: api.fetch, port: config.publicPort });   // takes requests before the routes and the pool exist
  const database = new Pool(config.database);
  registerOrderRoutes(api, createOrderUseCases(database));
};
```

```ts title="Prefer"
// src/root/run-server.ts
export const runServer = (config: Config): void => {
  const api = new Hono();
  const database = new Pool(config.database);

  registerOrderRoutes(api, createOrderUseCases(database));
  serve({ fetch: api.fetch, port: config.publicPort });
};
```
