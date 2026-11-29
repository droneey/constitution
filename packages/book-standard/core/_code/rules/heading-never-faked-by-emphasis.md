---
level: must
fact-type: heading-lies-in-document
about: {role: heading, concept: heading}
with: []
tightens: null
---

Every line that titles a **section** is a **heading**, never a paragraph of bold or italic **text**.

## Why

Emphasis has no level, so the section is missing from the outline, the table of contents and the anchors that assistive technology moves by — WCAG, Info and Relationships.

## Examples

```text title="Avoid"
# Refunds

**Card payments**

A card refund reaches you within 5 working days.
```

```text title="Prefer"
# Refunds

## Card payments

A card refund reaches you within 5 working days.
```
