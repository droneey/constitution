---
level: must
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: editor-schema
with: []
tightens: null
---

The **editor schema**, wherever the **repository** keeps it, differs in nothing from a fresh generation. A **spec** compares the two.

## Why

A stale copy is what editors fetch, and only a spec notices that the config schema moved on without it.

## Examples

```pseudo title="Avoid"
test "should hold a valid editor schema"
  # Arrange
  let committed = readFile("schema/deploy.schema.gen.json")
  # Act
  let isJsonSchema = checkIsJsonSchema(committed)

  # Assert
  assert isJsonSchema
```

```pseudo title="Prefer"
test "should match a fresh generation of the editor schema"
  # Arrange
  let committed = readFile("schema/deploy.schema.gen.json")
  # Act
  let fresh = toJsonSchema(deployConfigSchema)

  # Assert
  assert fresh is committed
```
