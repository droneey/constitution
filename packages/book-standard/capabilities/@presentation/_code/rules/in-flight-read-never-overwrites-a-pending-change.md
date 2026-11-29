---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: optimistic-change}
with: [integrations]
tightens: null
---

No **read** already in flight overwrites a **change of the program's data** that a **screen** shows before the **remote system** confirms it, an **optimistic change**.

## Why

A late read erases a change already shown, and the screen shows neither what the user did nor what the system holds.

## Examples

```pseudo title="Avoid"
function onTasksLoaded(tasks)
  setShownTasks(tasks)  # a read sent before the toggle erases it
```

```pseudo title="Prefer"
function onTasksLoaded(tasks)
  setConfirmedTasks(tasks)

let shownTasks = applyPending(confirmedTasks, pending.listAll())
```
