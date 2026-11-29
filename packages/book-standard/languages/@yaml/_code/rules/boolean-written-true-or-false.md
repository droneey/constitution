---
level: must
fact-type: value-written-in-format
about: {role: value, concept: boolean}
with: []
tightens: null
---

Every **boolean** is written `true` or `false`, in lower case.

## Why

YAML 1.1 also reads `yes`, `no`, `on` and `off` as booleans while YAML 1.2 reads them as text, and the YAML 1.2 schema strict readers use takes only the lower-case `true` and `false`, so any other spelling means different things to different readers — YAML 1.2.

## Examples

```yaml title="Avoid"
checkout:
  guestCheckout: yes
  savedCards: On
```

```yaml title="Prefer"
checkout:
  guestCheckout: true
  savedCards: true
```
