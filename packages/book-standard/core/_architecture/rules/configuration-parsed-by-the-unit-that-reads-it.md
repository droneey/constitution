---
level: must
fact-type: code-lies-in-artefact
about: {role: code, concept: parse}
with: []
tightens: null
---

Every **parse** of the **configuration** lives in the **unit** that reads it.

## Why

A configuration parsed apart from the unit that reads it, as in the root, is a decision no case of that unit proves — Humble Object and Seemann's Pure DI.

## Examples

```pseudo title="Avoid"
# root/orders
let poolSize = parseInteger(config.database.poolSize)

let database = createDatabaseClient({ url: config.database.url, poolSize })
```

```pseudo title="Prefer"
# root/orders
let database = createDatabaseClient(config.database)

# infrastructure/database/database-client
function createDatabaseClient(settings)
  let { url, poolSize } = parseDatabaseSettings(settings)
  ...
```
