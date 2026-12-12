---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: spec
with: []
tightens: null
---

Every **spec**, every **case** and every **doctest** runs unconditionally.
No **spec**, group of **cases**, **case** or **doctest** is skipped, left unfinished,
singled out so the others do not run, run only under a condition or expected to fail.
Exempt: a **spec**, a **case**
or a **doctest** whose compilation is limited to the **platform** its **code** is compiled for.

## Why

A skipped test looks like coverage and proves nothing,
and a singled-out one silently skips all the others.

## Examples

```pseudo title="Avoid"
skip test "should email the receipt"
  ...
only test "should refund the order"
  ...
```

```pseudo title="Prefer"
test "should email the receipt"
  ...

test "should refund the order"
  ...
```
