---
level: should
fact-type: activity-changes-artefact
about: {role: artefact, concept: commit-hook}
with: []
tightens: null
---

Every **clone**'s setup installs the **commit hooks**.

## Why

Hooks a person must remember to install are missing on exactly the machine that needs them.

## Examples

```text title="Avoid"
README
  1. Install the toolchain.
  2. Install the dependencies.
  3. Remember to install the commit hooks.
```

```text title="Prefer"
$ setup
installed the toolchain
installed the dependencies
installed the commit hooks
```
