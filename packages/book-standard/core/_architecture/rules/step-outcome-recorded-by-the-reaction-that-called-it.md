---
level: must
fact-type: call-outcome-recorded-by-code
about:
  role: outcome
  concept: call-outcome
with: []
tightens: null
---

Every **outcome of a saga's call** is recorded in its **saga**, only by the **reaction** that made the **call**, and never raised. It is recorded as its **kind of outcome** with the **phase** it moves its step or **compensation** into, **spent** where it spends it and the **time** of the next **attempt**, and as unknown where the **call** had no **answer**. An outcome the **call**'s **answer** says comes later is recorded by a **command** of the **composition module** once it arrives. Only the **saga** retries its **calls**, never the **participant** or **adapter** beneath it: the same **event** handed on again repeats its **attempt** and counts as no other, and a **revival** counts **attempts** afresh. A step of **unknown outcome** is resolved only by retrying it under the **identifiers** the **saga** derived for it, every **identifier** a **reaction** passes on being its **event**'s or derived from it. An **absence** a **reaction** meets in a **read** that may lag is a **transient failure**, recorded by a **saga**'s **reaction** as a **failed attempt**, never a **call refusal**. A **write** a **saga participant** loses to a concurrent one reaches the **saga** as a **failed attempt**. A late or **repeated outcome** leaves the **saga**'s **state** as it is, yields no **event**, raises no **failure** and neither spends its **reaction** nor holds back the **events** behind it. A **late outcome** is reported to the **operator** through the **fault reporter**, and a **repeated outcome** never is. A **defect** of a **saga's call** passes its **reaction** unrecorded. While its **edge worker** holds the **event** of such a **call**, the **saga's step** or **compensation** the **call** makes stays **pending**. Exempt: from the second, fifth and sixth sentences, a **defect**; from the first two sentences, a late or **repeated outcome**; from the first, an outcome the **answer** says comes later; from all but the seventh to the tenth sentences, a **saga a durable-execution engine runs**.

## Why

A saga is only as good as its record of what each call did, so an outcome left to a participant, a retry below the saga, a fresh key on a retry, or a late answer taken as news leaves it taking a landed step for one that never happened, charging twice or undoing a decision it already acted on — the saga pattern and the idempotent receiver.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
return function(event: ChargeDue, context)
  call charge({ paymentKey: event.paymentKey, amount: event.total }, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/charge-for-checkout.use-case
return function(event: ChargeDue, context)
  let saga = call checkoutSagaRepository.find(event.checkoutId, context)
  let outcome = call attempt(charge, { paymentKey: event.paymentKey, amount: event.total }, context)
  let recorded = CheckoutSaga.recordChargeOutcome(saga, event.attempt, outcome, clock.readTime())

  call checkoutSagaRepository.save(recorded.saga, recorded.events, context)

function attempt(command, input, context)
  try
    call command(input, context)
    return Outcome.Landed
  catch error as CardDeclinedError
    return Outcome.Refused({ code: error.code })
  catch error as TransientError
    return Outcome.FailedAttempt({ isAnswerMissing: error is TimeoutError })
```
