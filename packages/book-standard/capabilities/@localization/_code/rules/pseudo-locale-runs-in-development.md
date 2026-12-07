---
level: should
fact-type: program-holds-capability
about:
  role: program
  concept: program
with: []
tightens: null
---

Every **program** with a **catalogue** offers a pseudo-locale in development, accented and longer than its **source** and optionally right to left.

## Why

Without it, text written outside the catalogue, text cut by its box and sentences built by joining reach the first real translation unseen.

## Examples

```text title="Avoid"
locales in development
  en       Shopping cart
  uk       Кошик
```

```text title="Prefer"
locales in development
  en       Shopping cart
  uk       Кошик
  en-XA    [Šĥöƥƥîñĝ ċåŕţ one two]
  ar-XB    right to left, mirrored
```
