---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: catalogue-message}
with: []
tightens: null
---

Every variant of a sentence that a **value** it speaks of changes is chosen by a select inside its **catalogue message**. Such a **value** is a gender, a role or a status, and **code** never chooses the variant.

## Why

A variant chosen in code gives every language the source language's set of variants, and a language that needs another set cannot be translated.

## Examples

```pseudo title="Avoid"
# orders/presentation/bindings/queries/show-order
let status = order.status is Refunded
  ? translate(messages.refundedOn, locale, { date })
  : translate(messages.paidOn, locale, { date })
```

```pseudo title="Prefer"
# orders/presentation/bindings/queries/show-order.messages
let paymentStatus = "{status, select, refunded {Refunded on {date}} paid {Paid on {date}} other {Awaiting payment}}"

# orders/presentation/bindings/queries/show-order
let status = translate(messages.paymentStatus, locale, { status: order.status, date })
```
