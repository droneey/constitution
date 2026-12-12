---
level: should
fact-type: activity-follows-rule
about:
  role: activity
  concept: uncovered-case
with: []
tightens: null
---

Every **uncovered case** that is a real gap is closed by a **rule**,
an amendment or the project's own, never habit.
Exempt: an **uncovered case** opened by an **override** that turns a **rule** off.

## Why

A gap closed by habit is a rule nobody wrote: no check holds it,
no agent is served it and every newcomer decides the case again, while a written rule is read,
served and checked as the others are.

## Examples

```text title="Avoid"
(no rule places seed scripts; this
 is the third this month)

Agent:  Put it in scripts/ like the
        last two.
```

```text title="Prefer"
Agent:  No rule places seed scripts;
        this is the third. Proposed
        for the project's own rules:
        every seed script lies beside
        its store's adapter.
```
