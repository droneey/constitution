---
level: must
fact-type: formatter-formats-language
about: {role: formatter, concept: formatter}
with: []
tightens: null
---

Every **formatter** formats every **file** of its **language**. Exempt: a **formatter** of a **language** no active **chapter** of the project gives a **formatter**.

## Why

A file the formatter of its language leaves out is argued over in every review.

## Examples

```text title="Avoid"
formatter settings
  include: src/**
```

```text title="Prefer"
formatter settings
  include: **
```
