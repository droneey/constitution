---
level: should
fact-type: code-lies-in-code
about: {role: whole, concept: function}
with: []
tightens: null
---

Every **function** leaves its **failure** paths first, through guard clauses, so its main **path** stays at the top level of indentation. Exempt: a **function** whose nesting follows a hierarchy in its data, such as a parser or a tree walk.

## Why

Each level of nesting is one more condition a reader holds while reading a line, so a main path buried under them is the one most often misread.

## Examples

```pseudo title="Avoid"
function refundOrder(order)
  if order.isPaid then
    if not order.isRefunded then
      issueRefund(order)

      return markRefunded(order)
    else
      throw new OrderAlreadyRefundedError()
  else
    throw new OrderNotPaidError()
```

```pseudo title="Prefer"
function refundOrder(order)
  if not order.isPaid then
    throw new OrderNotPaidError()

  if order.isRefunded then
    throw new OrderAlreadyRefundedError()

  issueRefund(order)

  return markRefunded(order)
```
