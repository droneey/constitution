---
level: must
fact-type: heading-lies-in-document
about: {role: heading, concept: heading}
with: []
tightens: null
---

Every **heading** sits at most one level below the **heading** before it.

## Why

A reader who moves by headings, as assistive technology lets them, reads a skipped level as a missing section — the WHATWG Living Standard's rule on heading levels and the WAI's advice on headings.

## Examples

```text title="Avoid"
# Refunds
### Refunds of card payments
### Refunds of bank transfers
```

```text title="Prefer"
# Refunds
## Refunds of card payments
## Refunds of bank transfers
```
