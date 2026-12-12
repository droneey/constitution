---
level: must
fact-type: activity-changes-artefact
about:
  role: artefact
  concept: release-tag
with: []
tightens: null
---

No **release tag** is moved, deleted or reused.

## Why

A version must always name the same code,
and a release tag that can be moved
or made again lets whoever controls it swap the code under everyone who uses that version.

## Examples

```text title="Avoid"
v2.4.0 -> c3
found a bug in 2.4.0, fixed in d4
v2.4.0 -> d4  (tag moved)
```

```text title="Prefer"
v2.4.0 -> c3
found a bug in 2.4.0, fixed in d4
v2.4.1 -> d4
```
