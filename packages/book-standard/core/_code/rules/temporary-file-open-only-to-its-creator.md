---
level: must
fact-type: run-makes-resource
about:
  role: resource
  concept: temporary-file
with: []
tightens: null
---

Every **temporary file** or **folder** the **program** makes is open only to the **user** it runs as: no other **user** of its operating system can read or change it, from the moment it is made.

## Why

A temporary file another user can read hands them what the program wrote there, a secret among it, and one they can change feeds the program what they wrote, in the moment before its rights are narrowed as much as after.

## Examples

```pseudo title="Avoid"
let file = files.create(buildTemporaryPath("export", ".csv"), failIfExists: true)
files.setPermissions(file.path, ownerOnly)
```

```pseudo title="Prefer"
let file = files.create(buildTemporaryPath("export", ".csv"),
  failIfExists: true, permissions: ownerOnly)
```
