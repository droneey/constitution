---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: spec
with: []
tightens: null
---

Every **spec**, every **case** and every **doctest** runs unconditionally and can fail for a plausible bug no other **case** catches. No **spec**, group of **cases**, **case** or **doctest** is skipped, left unfinished, singled out so the others do not run, run only under a condition or expected to fail. Every **case** has been seen failing for the right reason, and one that cannot fail, such as a check of its own **arrange step**, of a **library** or a duplicate, is deleted. Exempt: from the second sentence, a **spec**, a **case** or a **doctest** whose compilation is limited to the **platform** its **code** is compiled for; from the third, a row of the table that pins a **set** of **constants** a reader outside the **code** relies on.

## Why

A skipped test, or one never seen failing, looks like coverage and proves nothing, a singled-out one silently skips all the others, and a case that catches nothing costs reading, running and updating and makes the specs look stronger than they are.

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
