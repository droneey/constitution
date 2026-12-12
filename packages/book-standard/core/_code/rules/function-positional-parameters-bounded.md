---
level: should
fact-type: function-takes-positional-parameter
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** takes at most `${parameter.max-positional-parameters}` **positional parameters**.
Exempt: a **function with a framework's signature**.

## Why

A caller must remember the order of every position and swaps two of them unseen,
and each new position changes every call.

## Examples

```pseudo title="Avoid"
function issueInvoice(customerId,
  dueOn, lines, currency, note)

issueInvoice(customerId, dueOn,
  lines, Eur, "Net 30")
```

```pseudo title="Prefer"
function issueInvoice(draft)

issueInvoice({
  customerId, dueOn, lines,
  currency: Eur, note: "Net 30"
})
```
