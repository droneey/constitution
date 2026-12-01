---
level: must
fact-type: code-maps-value
about:
  role: mapper
  concept: failure-mapper
with: []
tightens: null
---

The **remote transport**'s **mapper** itself maps its system's **unauthenticated failure** and **forbidden failure** to its **access errors**.

## Why

An access failure mapped by each feature its own way cannot be recognised in one place, so the program ends a session for one feature's refusal and misses another's expiry.

## Examples

```pseudo title="Avoid"
# infrastructure/payment-provider/failures
function mapProviderFailure(failure, codes)
  let featureError = codes[failure.code]  # 401 and 403 left to each feature's map

  if featureError is not <absent> then
    return new featureError({ cause: failure })

  return new PaymentProviderUnavailableError({ cause: failure })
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
```
