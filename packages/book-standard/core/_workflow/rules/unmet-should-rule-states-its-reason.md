---
level: should
fact-type: activity-gives-knowledge
about:
  role: activity
  concept: change
with: []
tightens: null
---

Every **change** that leaves a SHOULD **active rule** unmet states the **reason** for leaving it where its reader meets it. Such a place is beside the breach, as a **comment**, or the **change**'s **description** or **hand-back**.

## Why

A SHOULD left without a reason cannot be told from one broken by oversight, so the next reader undoes a choice made on purpose or copies a breach that was not one.

## Examples

```text title="Avoid"
Done: CSV export; customers asked
for it.
(the export file holds 900 lines,
 past the length a rule asks for)
```

```text title="Prefer"
Done: CSV export; customers asked
for it.
Left a SHOULD: the export file holds
900 lines, past the length asked for;
it is one generated table, with no
seam of meaning to split it on.
```
