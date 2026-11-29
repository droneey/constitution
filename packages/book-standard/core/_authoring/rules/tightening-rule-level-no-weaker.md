---
level: must
fact-type: rule-has-level
about: {role: rule, concept: rule}
with: []
tightens: null
---

Every **rule** that tightens another takes a **level** no weaker than the other's.

## Why

A child weaker than its parent reads as leave to break, where the parent binds, what the child names, so a SHOULD under a MUST lowers the MUST for that case without the override that would name it.

## Examples

```text title="Avoid"
languages/@typescript/_code/rules/timeout-passed-as-an-abort-signal.md
  level: should
  tightens: outside-call-has-a-timeout          a MUST
```

```text title="Prefer"
languages/@typescript/_code/rules/timeout-passed-as-an-abort-signal.md
  level: must
  tightens: outside-call-has-a-timeout
```
