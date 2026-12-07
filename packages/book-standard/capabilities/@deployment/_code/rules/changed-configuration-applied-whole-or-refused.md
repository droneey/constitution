---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: setting
with: []
tightens: null
---

While the **program** runs, the **settings** its **host** hands it change only as a whole set its **declaration** checked: a changed set is checked whole and swapped in at once, and a set that fails is refused, the last valid set kept. A **setting** that sized or opened something at start, such as a pool, a listening **address** or a storage **path**, changes only by a restart. Every **operation** runs to its end on the set of **settings** it started with.

## Why

A changed value applied in part, unchecked, or under something it sized at start runs the program on a state no start validated — the atomic configuration swap.

## Examples

```pseudo title="Avoid"
function onConfigChanged(raw, holder)
  for key in raw.keys
    holder.set(key, raw[key])
```

```pseudo title="Prefer"
function onConfigChanged(raw, holder, logger)
  let parsed = parseConfig(raw)

  when parsed
    is Invalid then logger.warn("configuration refused", { problems: parsed.problems })
    is Valid then holder.swap(parsed.config)
```
