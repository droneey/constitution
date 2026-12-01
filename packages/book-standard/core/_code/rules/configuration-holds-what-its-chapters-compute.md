---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: container
  concept: configuration
with: []
tightens: null
---

Every **tool**'s **configuration** in the **repository**'s root or a **package** holds every **setting** the **presets** of the active **chapters** give for the **rules** in force there, in the slices turned on there, computed from the **chapters**.

## Why

A configuration kept by hand drifts from the chapters: a setting goes missing, loosens or outlives its rule unseen.

## Examples

```text title="Avoid"
lint.json
  copied from another repository
  and kept by hand
```

```text title="Prefer"
$ constitution presets write
written lint.json
$ constitution presets check
$ echo $?
0
```
