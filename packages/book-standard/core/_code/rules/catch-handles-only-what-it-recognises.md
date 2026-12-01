---
level: must
fact-type: failure-handled-by-code
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Every **failure** that reaches **code**, caught or returned as a **value**, is handled there only when that **code** recognises it by the **failure**'s **type** or code, and is otherwise passed on, raised again or returned. An unrecognised **failure** of a **dependency** passes on as a **defect**, wrapped at most once in a **defect** of the **program**'s own. Exempt: from the first sentence, a **failure** that reaches a supervisor, the **handler of last resort** or the **code** where an **optional part** is called.

## Why

A failure handled where it is not understood is handled wrongly, and one logged and carried on leaves the program running on a state nobody expected.

## Examples

```pseudo title="Avoid"
try
  call chargePayment(order)
catch error
  log(error)
# goes on as if it was charged
```

```pseudo title="Prefer"
try
  call chargePayment(order)
catch error
  if error.code is PaymentDeclinedError.code then
    return askForAnotherCard()

  throw error
```
