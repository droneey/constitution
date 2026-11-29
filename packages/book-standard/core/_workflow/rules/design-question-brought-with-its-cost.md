---
level: should
fact-type: activity-gives-knowledge
about: {role: activity, concept: design-question}
with: []
tightens: null
---

Every **question of design** comes to the **agent's person** with its cost, the **code** and **specs** it adds.

## Why

A person who decides without the cost chooses a design other than the one that gets built.

## Examples

```text title="Avoid"
Agent:  Should invoices be sent by
        a queue or right away?
```

```text title="Prefer"
Agent:  Should invoices be sent by
        a queue or right away?
        a) right away: ~80 lines,
           2 specs;
        b) a queue: ~450 lines,
           9 specs, a queue server
           to run.
```
