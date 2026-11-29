---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: reconciliation-apply}
with: []
tightens: null
---

Every **program** with a **reconciliation apply** has a test that applies one **config file** twice and finds nothing changed the second time.

## Why

Only a test catches the first change that makes a second reconciliation apply change the managed world again, before a rerun in production does.

## Examples

```pseudo title="Avoid"
test "should create the declared record"
  # Arrange
  let world = createFakeWorld()
  let config = createConfig({ records: [createRecord({ name: "www" })] })

  # Act
  call reconcile(config, world)

  # Assert
  assert world.records.has("www")
```

```pseudo title="Prefer"
test "should change nothing when the same config file is applied twice"
  # Arrange
  let world = createFakeWorld()
  let config = createConfig({ records: [createRecord({ name: "www" })] })
  call reconcile(config, world)

  # Act
  let second = reconcile(config, world)

  # Assert
  assert second.outcome is NoChange
```
