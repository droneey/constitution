---
level: must
fact-type: code-uses-value
about: {role: value, concept: outcome-notice}
with: []
tightens: null
---

Every **outcome notice** of a **deferred call** is taken by a **delivery unit** of its **participant**'s **feature**, never by the **composition module**. That **unit**, such as the **handler** of the **remote system**'s **webhook** or a scheduled job that reads that system, matches the notice's **identifiers** to the **call**'s and calls a **command** of the **feature** that records the outcome.

## Why

A composition module that takes the notice itself leaves the participant's feature holding its call as accepted for ever, so the feature's compensation decides on a stale record, and parses the remote system's messages apart from the adapter that holds the rest of that system's model — an anti-corruption layer.

## Examples

```text title="Avoid"
composition/checkout/presentation/bindings/commands/
└── on-provider-webhook   takes the charge's outcome
                          and records it in the saga
```

```text title="Prefer"
features/payments/presentation/bindings/commands/
└── on-provider-webhook   calls record-charge-outcome
composition/checkout/presentation/bindings/commands/
└── on-charge-settled     reacts to payments' ChargeSettled
```
