---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: optimistic-write}
with: [integrations]
tightens: null
---

No **write** that overlaps another, such as one sent to a **remote system**, undoes its result: the rollback of one **optimistic write** leaves shown every **change of the program's data** that another unconfirmed **write** made.

## Why

A rollback that also undoes the other unconfirmed writes drops changes that still stand, and the screen shows neither what the user did nor what the system holds.

## Examples

```pseudo title="Avoid"
function onToggleDone(task)
  let before = tasks
  setTasks(markDone(tasks, task.id, not task.isDone))

  try
    call updateTask(task.id, { isDone: not task.isDone })
  catch refusal
    setTasks(before)  # also undoes every other unconfirmed toggle
```

```pseudo title="Prefer"
function onToggleDone(task)
  let write = pending.add(task.id, { isDone: not task.isDone })

  try
    call updateTask(task.id, { isDone: not task.isDone })
    pending.confirm(write)
  catch refusal
    pending.drop(write)
    showError(refusal)

let shownTasks = applyPending(confirmedTasks, pending.listAll())
```
