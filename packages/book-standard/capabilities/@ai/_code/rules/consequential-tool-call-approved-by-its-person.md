---
level: must
fact-type: person-approves-occurrence
about: {role: occurrence, concept: consequential-tool-call}
with: []
tightens: null
---

Every **consequential tool call** runs only once its **person** approves it. The approval is given for that **call** alone and shows it with the arguments it will run with. Exempt: a **call** of an **unattended run**.

## Why

The person answers for the action, so a call run on the language model's word alone acts in their name on whatever steered the model, and an approval shown without the actual arguments approves a call other than the one that runs.

## Examples

```pseudo title="Avoid"
let refundOrder = modelTool("refund_order", function(args, run)
  return payments.refund(args.orderId, args.amount, run.person))
```

```pseudo title="Prefer"
let refundOrder = modelTool("refund_order", function(args, run)
  let approval = run.person.approve({
    tool: "refund_order",
    orderId: args.orderId,
    amount: args.amount,
  })
  if not approval.granted then
    return toolRefused("the person declined the refund")

  return payments.refund(args.orderId, args.amount, run.person))
```
