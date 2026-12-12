---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: program
with: []
tightens: null
---

Every **program** with an **entry file** has a **boot spec** that sees it answer.

## Why

The entry files and the assembly are left out of the logic under coverage,
so without a boot spec a program wired wrong passes every check and fails in production.

## Examples

```pseudo title="Avoid"
test "should answer when started"
  # Arrange
  let server = createServer({
    placeOrder: createPlaceOrder(fakes),
  })
  # Act
  let answer = server.get("/health")

  # Assert
  assert answer.status is 200
```

```pseudo title="Prefer"
test "should answer when started"
  # Arrange
  let program = run({
    env: testEnvironment,
    outside: createOutsideFakes(),
  })
  # Act
  let answer = program.get("/health")

  # Assert
  assert answer.status is 200
```
