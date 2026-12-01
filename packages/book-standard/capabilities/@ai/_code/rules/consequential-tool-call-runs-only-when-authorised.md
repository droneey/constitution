---
level: must
fact-type: person-approves-occurrence
about:
  role: occurrence
  concept: consequential-tool-call
with: []
tightens: null
---

Every **consequential tool call** runs only on its **person**'s approval or, in an **unattended run**, within its **run grant**. The approval is given for that **call** alone and shows it with the arguments it will run with. A **call** of a **run** that acts for its **person** runs only once that **person** approves it. A **call** of an **unattended run** runs only within its **run grant**.

## Why

A call run on the language model's word alone acts on whatever steered the model: the person answers for the action of a run they stand behind, an approval shown without the actual arguments approves a call other than the one that runs, and no person approves a call of an unattended run, so only its run grant bounds it.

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
