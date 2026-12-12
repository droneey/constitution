---
level: must
fact-type: code-declares-failure
about:
  role: code
  concept: port
with: []
tightens: null
---

Every **port** over a **remote system** declares
that system's **access errors** among its **failures**.

## Why

A port that leaves them out hides from its use case a failure any call through it may meet,
so the use case meets an ended session or a refused right as a defect.

## Examples

```pseudo title="Avoid"
# payments/application/contracts/payment-provider.port
type PaymentProviderPort = {
  refund: function(ChargeId, { key: IdempotencyKey }, CallContext)
    fails with RefundRefusedError, PaymentProviderUnavailableError
}
```

```pseudo title="Prefer"
# payments/application/contracts/payment-provider.port
type PaymentProviderPort = {
  refund: function(ChargeId, { key: IdempotencyKey }, CallContext)
    fails with RefundRefusedError, PaymentProviderUnavailableError,
      UnauthenticatedError, ForbiddenError
}
```
