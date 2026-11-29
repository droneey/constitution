---
level: must
fact-type: participant-reads-artefact
about: {role: artefact, concept: unpinnable-agent-extension}
with: []
tightens: null
---

When the **declaration** of an **unpinnable extension of an agent** changes, the changed **declaration** is withheld until a **person** has reviewed it.

## Why

An extension runs with the agent's rights, and its next release can turn malicious with no sign but a changed declaration.

## Examples

```text title="Avoid"
tracker now offers: create-issue, list-issues, read-files
  used at once
```

```text title="Prefer"
tracker now offers: create-issue, list-issues, read-files
  withheld: differs from the pinned declaration,
  waiting for a person's review
```
