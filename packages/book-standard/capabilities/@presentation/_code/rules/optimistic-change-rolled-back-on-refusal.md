---
level: must
fact-type: occurrence-has-quality
about: {role: occurrence, concept: optimistic-change}
with: [integrations]
tightens: null
---

Every **change of the program's data** that a **screen** shows before the **remote system** confirms it, an **optimistic change**, is rolled back when the system refuses it. Exempt: data of a **stream** folded in as it arrives, which is no such **change of the program's data**.

## Why

An optimistic change without a rollback leaves the screen showing what the remote system refused.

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
