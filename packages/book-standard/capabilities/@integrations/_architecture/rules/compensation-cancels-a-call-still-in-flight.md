---
level: must
fact-type: code-makes-call
about: {role: code, concept: compensation}
with: []
tightens: null
---

Where its **remote system** can cancel a **call** in flight by key, every **compensation** of a step of **unknown outcome** does so. It cancels the **call** under the step's **identifiers**, so the **call** cannot land after the **compensation**.

## Why

A compensation that finds nothing to undo while the call is still in flight lands, and the call then lands after it, leaving a charge or a booking for an order the saga already rewound.

## Examples

```pseudo title="Avoid"
# composition/checkout/application/use-cases/commands/undo-charge.use-case
    let charge = await findCharge({ key: saga.chargeKey }, context)

    if charge is <absent> then
      return  # the charge still in flight lands after this

    await refundCharge({ chargeId: charge.id, key: saga.refundKey }, context)
```

```pseudo title="Prefer"
# composition/checkout/application/use-cases/commands/undo-charge.use-case
    let cancelled = await cancelCharge({ key: saga.chargeKey }, context)

    if cancelled is AlreadyLanded then
      await refundCharge({ chargeId: cancelled.chargeId, key: saga.refundKey }, context)
```
