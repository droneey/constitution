---
level: should
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: deprecation-mark}
with: []
tightens: null
---

Every **deprecation mark** names what replaces the **code** it marks.

## Why

A mark that names no replacement tells a caller to leave and not where to go, so the caller stays and finds no way off it.

## Examples

```pseudo title="Avoid"
/** @deprecated */
export function computeInvoiceTotal(invoice)
```

```pseudo title="Prefer"
/** @deprecated use Invoice.computeTotal(invoice), which rounds per line */
export function computeInvoiceTotal(invoice)
```
