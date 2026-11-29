---
level: should
fact-type: activity-changes-artefact
about: {role: artefact, concept: commit-hook}
with: []
tightens: null
---

No **commit hook** is installed by a **package manager**'s install script.

## Why

An install script is skipped wherever install scripts are turned off, as they should be for dependencies, so hooks installed by one are missing on that machine, and a repository that relies on one cannot turn install scripts off.

## Examples

```text title="Avoid"
package manifest
  install script: install the commit hooks
```

```text title="Prefer"
package manifest
  install scripts: off

setup task
  install the toolchain
  install the dependencies
  install the commit hooks
```
