---
level: must
fact-type: code-uses-value
about: {role: value, concept: key-retention}
with: []
tightens: null
---

Every **key retention** and every time for an **outcome notice** that a **participant**'s **port** declares reaches the **saga** through its **feature**'s **surface**. The **composition module** keeps no copy of either.

## Why

A time copied into the composition module stays when the port's changes, so the saga retries under a key its remote system no longer keeps, or takes for overdue a notice the system is still within its time to give — a single source of truth.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/fail-charge-attempt.use-case
let chargeKeyRetention = hours(24)  # a copy of the payments port's
```

```pseudo title="Prefer"
# payments/application/contracts/payment-provider.port
let chargeKeyRetention: Duration = hours(24)
let chargeNoticeTime: Duration = minutes(30)

# composition/checkout/application/use-cases/commands/fail-charge-attempt.use-case
import { chargeKeyRetention } from "features/payments"
```
