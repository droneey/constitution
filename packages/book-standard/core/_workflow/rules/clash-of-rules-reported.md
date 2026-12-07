---
level: should
fact-type: participant-tells-participant
about:
  role: teller
  concept: participant
with: []
tightens: null
---

Every **agent** or **person** who meets a **clash of rules** reports it.

## Why

A clash met and left unsaid is met again by every change of that case, each deciding it its own way, and the rule that is wrong is never fixed.

## Examples

```text title="Avoid"
Agent:  Done. (one rule asks the CLI's
        errors on stdout, another on
        stderr; it chose stderr and
        said nothing)
```

```text title="Prefer"
Agent:  Done. Clash reported: one rule
        asks the CLI's errors on stdout,
        another on stderr. Followed the
        one about CLIs, the narrower.
```
