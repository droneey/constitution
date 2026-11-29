---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: field}
with: []
tightens: null
---

Every **field** that takes only one of several forms of its **value** shows a hint of that form. Such a hint gives the order of a date or the length of a code.

## Why

A person who types a value in another form, such as a date in the order their country uses, is refused without knowing why — WCAG 2.2, Labels or Instructions.

## Examples

```pseudo title="Avoid"
TextField(
  label: "Card expiry",
  name: "cardExpiry",
  purpose: CardExpiry
)
```

```pseudo title="Prefer"
TextField(
  label: "Card expiry",
  hint: "MM/YY, as printed on the card",
  name: "cardExpiry",
  purpose: CardExpiry
)
```
