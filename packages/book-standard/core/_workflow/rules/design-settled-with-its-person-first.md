---
level: should
fact-type: activity-precedes-activity
about: {role: earlier, concept: design-question}
with: []
tightens: null
---

Every **question of design** is settled with the **agent's person** before **code** is written for it. Exempt: a **question of design** over a **consequential change** that the **task** its **person** set does not name.

## Why

Code written on an unsettled design is rewritten when it is settled.

## Examples

```text title="Avoid"
Person: Let customers save their
        carts.
Agent:  Done: a carts table, a
        sync worker and a cache,
        1,400 lines.
```

```text title="Prefer"
Person: Let customers save their
        carts.
Agent:  Two designs:
        a) a saved-carts table,
           ~300 lines, nothing new
           installed;
        b) a) and a cache, ~900
           lines, adds a cache
           server.
        Which one?
Person: a.
```
