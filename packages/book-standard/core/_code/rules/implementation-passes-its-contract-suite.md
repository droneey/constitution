---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: implementation}
with: []
tightens: null
---

Every **fake**, and every real **implementation** whose **engine** runs in the **sandbox**, passes the suite of its **faked contract**. A **fake** of a **platform**'s own API is held to it the same way.

## Why

A fake no suite holds to the contract behaves unlike the real one, so every test that uses it proves the wrong thing — contract testing.

## Examples

```pseudo title="Avoid"
# __tests__/payment.suite
function runPaymentSuite(createPayment)
  test "should refund the charge it took"
    ...

# __tests__/payment.fake.test
runPaymentSuite(createPaymentFake)

# infrastructure/card-gateway/__tests__/payment.adapter.integration.test
test "should refund a captured charge"
  ...
```

```pseudo title="Prefer"
# __tests__/payment.fake.test
runPaymentSuite(createPaymentFake)

# infrastructure/card-gateway/__tests__/payment.adapter.integration.test
runPaymentSuite(createCardPaymentAdapter)
```

```pseudo title="Avoid"
# __tests__/keystore.fake
class KeystoreFake implements PlatformKeystore
  ...
# no case holds it to the platform's keystore
```

```pseudo title="Prefer"
# __tests__/keystore.suite
function runKeystoreSuite(createKeystore)
  test "should fail with KeyNotFoundError when the alias is unknown"
    ...

# __tests__/keystore.fake.test
runKeystoreSuite(createKeystoreFake)

# __tests__/keystore.device.test
runKeystoreSuite(createPlatformKeystore)
```
