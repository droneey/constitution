---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: extension-of-an-agent}
with: []
tightens: null
---

Every **extension of an agent** is pinned to an exact version or **digest**, never run at a moving reference. Exempt: an **unpinnable extension of an agent**.

## Why

An extension runs with the agent's rights, and its next release can turn malicious with no sign but a changed declaration.

## Examples

```text title="Avoid"
agent extensions
  tracker  tracker-server@latest
```

```text title="Prefer"
agent extensions
  tracker  tracker-server@2.4.1
```
