---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: outcome-notice
with: []
tightens: null
---

Every **outcome notice** of a **deferred call** is taken by its **participant**'s **feature** and reaches the **saga** only by that **feature**'s **event**. The **feature**'s **delivery unit**, such as the **handler** of the **remote system**'s **webhook** or a scheduled job reading that system, matches the notice's **identifiers** to the **call**'s and calls a **command** of the **feature** that records the outcome and yields that **event**, never leaving it to the **composition module**. The **saga**'s **reaction** to that **event** records the outcome in the **saga**'s **aggregate** by a transition. The notice is the outcome of its step's or **compensation**'s latest **call** made due, whatever **attempt** it answers. The **reaction** that made the **call** records its acceptance by a transition, with the **time** its notice is due, as its **port** declares it, counted from when the **call** was made. While the **call** is unsettled past that **time**, a scheduled **delivery unit** of the **composition module** records it by a transition as a **failed attempt** of unknown outcome. Exempt: a **saga a durable-execution engine runs**.

## Why

An outcome that comes later is lost, recorded twice or matched to the wrong attempt unless one feature takes it, one event carries it and the saga's aggregate holds when it is due — the saga pattern and an anti-corruption layer.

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
