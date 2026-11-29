---
level: must
fact-type: artefact-pinned-to-release
about: {role: artefact, concept: unpinnable-agent-extension}
with: []
tightens: null
---

Every **unpinnable extension of an agent** has its **declaration** of what it offers pinned.

## Why

An extension runs with the agent's rights, and its next release can turn malicious with no sign but a changed declaration.

## Examples

```text title="Avoid"
agent extensions
  tracker  https://tracker.example/agent    whatever it offers today
```

```text title="Prefer"
agent extensions
  tracker  https://tracker.example/agent
    offers, pinned: create-issue, list-issues
```
