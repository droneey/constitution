---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: tool}
with: []
tightens: null
---

Every **tool** no **lockfile** pins, and the **code**'s runtime, is pinned to one exact version in a **file** of the **repository**. Exempt: the **build tool a package's manifest requires**, which whoever builds the **package** resolves.

## Why

A version no file pins is whatever each machine resolves, so the check reports differently from one machine to the next.

## Examples

```text title="Avoid"
README
  Install the latest type checker,
  then run the check.
```

```text title="Prefer"
tools file
  type-checker  5.6.3
```
