---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: schema-migration}
with: []
tightens: null
---

Every **schema migration** of a **store** several instances share is applied by one **run**, never by each instance as it boots.

## Why

An instance that applies schema migrations as it boots needs the right to alter the schema in its everyday credential, which then lets any flaw of the program alter it too, and its migration lands in the middle of a rolling deploy instead of in a step the deploy controls — least privilege.

## Examples

```pseudo title="Avoid"
# main
let client = new StoreClient(config.ownerDatabaseUrl)

await applyMigrations(client)  # every instance, at every boot
serve(createProgram(client))
```

```pseudo title="Prefer"
# entrypoints/migrate/main
let client = new StoreClient(config.migratorDatabaseUrl)

await applyMigrations(client)

# main
let client = new StoreClient(config.databaseUrl)

serve(createProgram(client))
```
