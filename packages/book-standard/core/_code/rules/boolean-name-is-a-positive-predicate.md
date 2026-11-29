---
level: should
fact-type: name-conveys-meaning
about: {role: name, concept: boolean-name}
with: []
tightens: null
---

Every **boolean name** is a positive **predicate**, never a negated one.

## Why

A negated name turns every check of it into a double negation, and the reader inverts it in their head at every use.

## Examples

```pseudo title="Avoid"
let isPaid = invoice.balance is 0
let isNotOverdue = today <= invoice.dueOn

if not isNotOverdue and not isPaid then
  sendReminder(invoice)
```

```pseudo title="Prefer"
let isPaid = invoice.balance is 0
let isOverdue = today > invoice.dueOn

if isOverdue and not isPaid then
  sendReminder(invoice)
```
