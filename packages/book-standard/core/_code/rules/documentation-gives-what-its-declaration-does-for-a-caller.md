---
level: should
fact-type: artefact-conveys-meaning
about: {role: artefact, concept: documentation}
with: []
tightens: null
---

Every **documentation** gives what its **declaration** does for a caller, such as what it requires of its input, a unit of measure, a **failure**, an **effect**, a bound or a default, never restating its **names** and **types**.

## Why

A caller reads documentation in place of the code, so documentation that repeats the names and types tells the caller nothing, and drifts from them when they change.

## Examples

```pseudo title="Avoid"
/**
 * Issues an invoice.
 * @param order the order
 * @returns the invoice
 */
export function issueInvoice(order) -> Invoice | OrderNotPlacedError
```

```pseudo title="Prefer"
/**
 * Issues the invoice of a placed order, in the order's currency.
 * Fails with OrderNotPlacedError while the order is a draft.
 */
export function issueInvoice(order) -> Invoice | OrderNotPlacedError
```
