---
level: must
fact-type: activity-follows-rule
about:
  role: activity
  concept: change
with: []
tightens: null
---

No **change** takes a nearby breach of an **active rule**, in any **artefact**,
as a **reason** to break that **rule**.
Such an **artefact** may be **code**,
a **document** or a **setting** the **change** touches or lies beside.

## Why

Work made like its neighbours copies their breaches, so one breach left in place, in code,
a document or a setting, spreads to every change made beside it,
until the rule is kept nowhere near it.

## Examples

```text title="Avoid"
// every handler around it
catch (e) { return null }

// the change, written like them
catch (e) { return null }
```

```text title="Prefer"
// the change, as the rule demands
catch (e) { throw new RefundFailed(e) }

Agent: The handlers around it drop
       their errors; reported, not
       copied.
```
