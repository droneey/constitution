---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: optimistic-change
with:
- integrations
tightens: null
---

Every **optimistic change**, a **change of the program's data** a **screen** shows before the **remote system** confirms it, is rolled back when the system refuses it. It is an optimistic update, a **pending item** shown from its **write**'s input. No **read** already in flight overwrites such a **change of the program's data** while it is unconfirmed. The rollback of one **optimistic write** leaves shown every **change of the program's data** that another unconfirmed **write** made. A **pending item** whose **identifier** the **remote system** assigns is shown beside the data the system confirmed, never written into it. Exempt: data of a **stream** folded in as it arrives.

## Why

An optimistic change without its rollback shows what the system refused, one shown late leaves the action looking lost, a read in flight that lands after it erases it, and a rollback that also undoes another unconfirmed write drops a change that still stands — optimistic UI.

## Examples

```pseudo title="Avoid"
function onRename(project, name)
  setProjects(projects => applyRename(projects, project.id, name))

  call renameProject(project.id, name)  # a refusal leaves the new name shown
```

```pseudo title="Prefer"
function onRename(project, name)
  let write = pending.add(project.id, { name })

  try
    call renameProject(project.id, name)
    pending.confirm(write)
  catch refusal
    pending.drop(write)
    showError(refusal)
```
