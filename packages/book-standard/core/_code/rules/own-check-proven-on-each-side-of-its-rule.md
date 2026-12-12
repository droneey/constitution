---
level: must
fact-type: test-code-proves-artefact
about:
  role: proved
  concept: lint-rule
with: []
tightens: null
---

Every **lint rule** or **plugin** the project writes for a **rule**,
a **plugin** being one it ships in a **preset**,
is proven by **code** it fails on and by **code** it passes,
each **exemption** of the **rule** that **code** can show among the **code** it passes.

## Why

A lint rule proven only by the code it fails on can fail on what its rule allows,
and one proven only by what it passes can miss every breach;
either way it holds a rule other than the one written,
and one that skips an exemption forces a suppression on code that keeps the rule.

## Examples

```text title="Avoid"
check of absence-spelled-by-one-value
  fails on: a field set to an empty string to say it is absent
```

```text title="Prefer"
check of absence-spelled-by-one-value
  fails on: a field set to an empty string to say it is absent
  passes:   a field left absent
  passes:   the spelling of absence an outside format imposes, which the rule exempts
```
