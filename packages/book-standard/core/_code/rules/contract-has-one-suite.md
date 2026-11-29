---
level: should
fact-type: test-code-proves-artefact
about: {role: proved, concept: faked-contract}
with: []
tightens: null
---

Every **faked contract** has one **contract suite**.

## Why

A fake no suite holds to the contract behaves unlike the real one, so every test that uses it proves the wrong thing — contract testing.

## Examples

```pseudo title="Avoid"
# __tests__/payment.fake.test
test "should refund the charge it took"
  ...

# infrastructure/card-gateway/__tests__/payment.adapter.integration.test
test "should refund a captured charge"
  ...
```

```pseudo title="Prefer"
# __tests__/payment.suite
function runPaymentSuite(createPayment)
  test "should refund the charge it took"
    ...

# __tests__/payment.fake.test
runPaymentSuite(createPaymentFake)

# infrastructure/card-gateway/__tests__/payment.adapter.integration.test
runPaymentSuite(createCardPaymentAdapter)
```
