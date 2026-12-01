---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: enumeration
with: []
tightens: null
---

Every **enumeration** the **program** writes into a **shared format** is declared extensible. Its readers are told to expect **values** they do not know. Exempt: a **set** complete by its meaning, such as a sort direction or the days of the week, which stays closed, and an **enumeration** in a **store** only the **program**'s own releases read.

## Why

A reader that fails on a new value breaks on the first one its writer adds, though nothing it relies on changed.

## Examples

```text title="Avoid"
OrderPlaced:
  status:
    enumeration:
    - draft
    - paid
    - shipped
```

```text title="Prefer"
OrderPlaced:
  status:
    enumeration:
    - draft
    - paid
    - shipped
    extensible: true
    description: Readers expect values not listed here.
```
