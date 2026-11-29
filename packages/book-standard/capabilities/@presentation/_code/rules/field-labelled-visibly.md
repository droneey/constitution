---
level: must
fact-type: artefact-has-artefact
about: {role: artefact, concept: field}
with: []
tightens: null
---

Every **field** has a visible label. A placeholder is no label, only an **example** of the **value**.

## Why

A placeholder vanishes as the person types, so they forget what the field asked for, and many read it as a value already filled in — WCAG 2.2, Labels or Instructions.

## Examples

```pseudo title="Avoid"
TextField(
  name: "email",
  kind: Email,
  placeholder: "Email"
)
```

```pseudo title="Prefer"
TextField(
  label: "Email",
  name: "email",
  kind: Email,
  placeholder: "ana@example.com"
)
```
