---
level: should
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **remote transport**'s **failures** are mapped by one **mapper** all its **adapters** share. It maps them into the **failures** of the **ports** they implement, a transient one included.

## Why

A mapping repeated in each adapter drifts, so one system's failure reaches different features as different errors, and each feature restates what they all share.

## Examples

```pseudo title="Avoid"
# payments/infrastructure/payment-provider/payment.adapter
catch TransportFailure as failure
  throw failure.status == 429 ? new PaymentProviderBusyError({ cause: failure }) : failure

# billing/infrastructure/payment-provider/payout.adapter
catch TransportFailure as failure
  throw failure.status >= 500 ? new PayoutsUnavailableError({ cause: failure }) : failure
```

```pseudo title="Prefer"
# payments/infrastructure/payment-provider/payment.adapter
catch TransportFailure as failure
  throw mapProviderFailure(failure, paymentCodes)

# billing/infrastructure/payment-provider/payout.adapter
catch TransportFailure as failure
  throw mapProviderFailure(failure, payoutCodes)
```
