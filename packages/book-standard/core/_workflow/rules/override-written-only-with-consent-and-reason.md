---
level: must
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: override
with: []
tightens: null
---

Every **override** is written only with a **person**'s consent and its **reason**.

## Why

An override lowers a rule for every change after it,
so one written without a person's consent turns a rule off that nobody chose to,
and one without its reason cannot be told, later, from a mistake.

## Examples

```yaml title="Avoid"
overrides:
  - rule: book-standard/file-length-bounded
    level: 'off'
```

```yaml title="Prefer"
overrides:
  - rule: book-standard/file-length-bounded
    level: 'off'
    reason: >-
      The generated tariff table runs
      to 4,000 lines until the vendor
      ships its API (agreed by the lead).
```
