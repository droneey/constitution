---
level: should
fact-type: code-maps-value
about: {role: mapper, concept: failure-mapper}
with: []
tightens: null
---

The **remote transport**'s **mapper** takes each **feature**'s codes from that **feature**'s own map, never naming them itself.

## Why

A mapper that named each feature's codes itself would know every feature and change with each of them.

## Examples

```pseudo title="Avoid"
# infrastructure/payment-provider/failures
function mapProviderFailure(failure)
  when failure.code
    is "card_declined" then return new PaymentRefusedError({ cause: failure })
    is "payout_limit" then return new PayoutLimitReachedError({ cause: failure })
    else return new PaymentProviderUnavailableError({ cause: failure })
```

```pseudo title="Prefer"
# infrastructure/payment-provider/failures
function mapProviderFailure(failure, codes)
  when failure.status
    is 401 then return new UnauthenticatedError({ cause: failure })
    is 403 then return new ForbiddenError({ cause: failure })

  let featureError = codes[failure.code]

  if featureError is not <absent> then
    return new featureError({ cause: failure })

  return new PaymentProviderUnavailableError({ cause: failure })

# payments/infrastructure/payment-provider/payment-codes
let paymentCodes = { card_declined: PaymentRefusedError }
```
