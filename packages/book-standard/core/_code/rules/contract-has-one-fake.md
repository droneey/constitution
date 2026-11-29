---
level: should
fact-type: implementation-implements-contract
about: {role: contract, concept: faked-contract}
with: []
tightens: null
---

Each **faked contract** has one **fake**, shared by every **spec** that needs it.

## Why

A fake per spec drifts from the real implementation in as many ways as there are specs.

## Examples

```pseudo title="Avoid"
# __tests__/pay-order.use-case.test
function fakePayment()
  return { charge: approve }

# __tests__/refund-order.use-case.test
function fakePayment()
  return { charge: approve,
    refund: approve }
```

```pseudo title="Prefer"
# __tests__/payment.fake
class PaymentFake implements PaymentPort
  charges: List<Charge>
  refunds: List<Refund>

# __tests__/pay-order.use-case.test
let payments = new PaymentFake()

# __tests__/refund-order.use-case.test
let payments = new PaymentFake()
```
