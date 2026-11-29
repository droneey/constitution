---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: implementation}
with: []
tightens: null
---

While its **engine** can run in the **sandbox**, every **implementation** over an **outside system** is proven against that **engine**. Every **failure** it maps is proven against that **engine** too.

## Why

A fake proves only the code that relies on the contract, so an implementation never run on its engine ships its mismatches with that engine unseen, a failure mapping among them, which maps the failure its author expected rather than the one the engine gives.

## Examples

```pseudo title="Spec"
# orders/infrastructure/sql/__tests__/sql-order-repository.adapter.integration.test
let database = startSandboxDatabase()

function createRepository()
  return createSqlOrderRepositoryAdapter({ driver: database.driver })

runOrderRepositorySuite(createRepository)
```

```pseudo title="Avoid"
test "should fail with OrderAlreadyExistsError when the id is taken"
  # Arrange
  let driver = createDriverStub({ insert: fails(DuplicateKey) })
  let orders = createSqlOrderRepositoryAdapter({ driver })
  # Act
  let failure = thrownBy(function() orders.add(createOrder()))

  # Assert
  assert failure is OrderAlreadyExistsError({ orderId: "order-7" })
```

```pseudo title="Prefer"
test "should fail with OrderAlreadyExistsError when the id is taken"
  # Arrange
  let orders = createSqlOrderRepositoryAdapter({ driver: sandboxDatabase.driver })
  orders.add(createOrder())
  # Act
  let failure = thrownBy(function() orders.add(createOrder()))

  # Assert
  assert failure is OrderAlreadyExistsError({ orderId: "order-7" })
```
