---
level: must
fact-type: code-runs-work
about: {role: runner, concept: server}
with: []
tightens: null
---

Every **server** starts whatever the state of the systems it depends on. A system out of reach at its start never makes the start fail, and a **required system** out of reach keeps the **server**'s **readiness check**, where it has one, failing until the **server** reaches it.

## Why

A host starts instances and their dependencies in no fixed order, and a server that exits when one is late restarts in a loop that delays its own recovery.

## Examples

```ts title="Avoid"
// src/root/run-server.ts
export const runServer = async (config: Config): Promise<void> => {
  const database = new Pool(config.database);

  await database.query("select 1");   // a late store fails the start, and the host restarts it in a loop
  openListeners(assembleServer(config, database));
};
```

```ts title="Prefer"
// src/root/run-server.ts
export const runServer = (config: Config): void => {
  const database = new Pool(config.database);
  const readiness = createReadiness({
    requiredSystems: [checkOrdersDatabase(database)],
    policy: config.readiness,
  });

  openListeners(assembleServer(config, database, readiness));
};
```
