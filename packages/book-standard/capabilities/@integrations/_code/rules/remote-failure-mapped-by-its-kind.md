---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** of a **call** to a **remote system** is mapped by its kind.
A **failure** the **remote system** answered,
a lost **connection** and a **timeout** each maps to an **error** of the **program**'s own.

## Why

The three map to different errors of the program, each with its own next step,
so a program that maps them alike sends its user to retry what was refused
or to fix what only timed out.

## Examples

```pseudo title="Avoid"
# infrastructure/payment-provider/failures
function mapProviderFailure(failure)
  return new PaymentProviderUnavailableError({ cause: failure })  # a refusal, a lost connection and a timeout alike
```

```pseudo title="Prefer"
# infrastructure/payment-provider/failures
function mapProviderFailure(failure)
  when failure
    is RemoteAnswered then return new PaymentRefusedError(failure.code, { cause: failure })
    is ConnectionLost then return new PaymentProviderUnreachableError({ cause: failure })
    is TimedOut then return new PaymentProviderTimedOutError({ cause: failure })
```
