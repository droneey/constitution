---
level: must
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: generated-file
with: []
tightens: null
---

Every **generated file** the **repository** keeps differs in nothing from a fresh generation from
its **source**, and a **check** compares the two.

## Why

A kept copy that has gone stale is what its readers take,
an editor or a fresh clone's check among them,
and only a comparison notices that its source moved on without it.

## Examples

```pseudo title="Avoid"
test "should hold a valid deploy schema"
  # Arrange
  let committed = readFile("schema/deploy.schema.gen.json")
  # Act
  let isJsonSchema = checkIsJsonSchema(committed)

  # Assert
  assert isJsonSchema
```

```pseudo title="Prefer"
test "should match a fresh generation of the deploy schema"
  # Arrange
  let committed = readFile("schema/deploy.schema.gen.json")
  # Act
  let fresh = toJsonSchema(deployConfigSchema)

  # Assert
  assert fresh is committed
```
