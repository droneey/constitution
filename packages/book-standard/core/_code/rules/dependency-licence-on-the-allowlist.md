---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: dependency
with: []
tightens: null
---

Every **dependency** the **program** ships or loads at **run** time has a **licence** on the project's allowlist. Exempt: a **tool** named with its **reason** whose one job is building, testing or checking the **program**, and the system the **program** runs on, such as an operating system, an image's base and its system **packages**.

## Why

A licence the project cannot honour is an obligation it took on without knowing, while the system it runs on comes under that system's own licences.

## Examples

```text title="Avoid"
$ licences
chart-kit 4.0.0  AGPL-3.0
date-kit  2.3.1  MIT
no allowlist; nothing refused
```

```text title="Prefer"
allowlist: MIT, Apache-2.0,
  BSD-3-Clause, ISC
$ licences
chart-kit 4.0.0  AGPL-3.0
  not on the allowlist: refused
date-kit  2.3.1  MIT
```
