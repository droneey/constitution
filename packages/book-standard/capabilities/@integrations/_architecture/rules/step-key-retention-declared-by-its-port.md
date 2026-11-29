---
level: must
fact-type: code-declares-declaration
about: {role: code, concept: port}
with: []
tightens: null
---

Every **port** through which a **saga's call** reaches a **remote system** under a **step key** declares its **key retention**.

## Why

A retry under the step's key is safe only while its remote system still knows the key, and a saga that cannot see that time cannot keep its retries within it.

## Examples

```pseudo title="Avoid"
# payments/application/contracts/payment-provider.port
type PaymentProviderPort = {
  charge: function(ChargeRequest, { key: IdempotencyKey }, CallContext): ChargeAnswer
    fails with PaymentRefusedError, PaymentProviderUnavailableError,
      UnauthenticatedError, ForbiddenError
}
```

```pseudo title="Prefer"
# payments/application/contracts/payment-provider.port
type PaymentProviderPort = {
  charge: function(ChargeRequest, { key: IdempotencyKey }, CallContext): ChargeAnswer
    fails with PaymentRefusedError, PaymentProviderUnavailableError,
      UnauthenticatedError, ForbiddenError
}

let chargeKeyRetention: Duration = hours(24)
```
