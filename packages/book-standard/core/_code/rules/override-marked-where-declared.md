---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: method}
with: []
tightens: null
---

Every **method** that overrides one of its base is marked as an override where it is declared, by the **language**'s **override mark** wherever the **language** has one. Exempt: a constructor, and a **method** of the **language**'s root **type** that the **language** calls to build or extend a **class**.

## Why

Without the mark, a new method that overrides one by accident changes behaviour silently instead of failing the check.

## Examples

```pseudo title="Avoid"
class PaymentDeclinedError
  extends AppError
  # overrides, but nothing says so
  function formatMessage()
    return "Card declined"
```

```pseudo title="Prefer"
class PaymentDeclinedError
  extends AppError
  override function formatMessage()
    return "Card declined"
```
