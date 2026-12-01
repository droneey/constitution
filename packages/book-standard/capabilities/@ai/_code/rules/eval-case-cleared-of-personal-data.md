---
level: must
fact-type: eval-holds-eval-case
about:
  role: case
  concept: eval-case
with:
- people
tightens: null
---

Every **eval case** drawn from real use or a production sample is cleared of **personal data** before it is kept.

## Why

A case copied from a person's real input carries their data into the eval and every copy of it, where everyone who runs the eval reads it and no request to erase it reaches.

## Examples

```text title="Avoid"
case 418   "I'm Olena Kovalenko, card ending 4417,
            order 88213 never reached 12 Lypova St."
           -> shipping
```

```text title="Prefer"
case 418   "I'm [name], card ending [card],
            order [order] never reached [address]."
           -> shipping
```
