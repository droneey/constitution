---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: schema-migration}
with: []
tightens: null
---

Every **schema migration** is proven on the **store**'s real **engine** by a check that applies it, with the others since the last **release of the program**, to the **schema** of that **release of the program**.

## Why

A schema migration proven only on an empty store or another engine fails on the schema and the locks production has.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/__tests__/migrations.integration.test
test "should reach the current schema when migrated"
  # Arrange
  let store = startInMemoryStore()  # another engine, from an empty schema

  # Act
  await applyMigrations(store)

  # Assert
  assert await readSchema(store) == currentSchema
```

```pseudo title="Prefer"
# orders/infrastructure/database/__tests__/migrations.integration.test
test "should reach the current schema when migrated from the last release's"
  # Arrange
  let store = startStoreOnItsRealEngine()
  await restoreSchema(store, loadReleaseSchema("1.4.0"))

  # Act
  await applyMigrations(store)

  # Assert
  assert await readSchema(store) == currentSchema
```
