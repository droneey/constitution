---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: setting}
with: []
tightens: null
---

Every **person**'s **own settings** for their **agents** stay on that **person**'s machine.

## Why

Settings one person keeps for their own agent bind every other person's agent once they reach the project's files, though nobody chose them as the project's limits.

## Examples

```text title="Avoid"
the repository
  agent settings: deny reading .env
  Ann's own settings: her model, her theme
```

```text title="Prefer"
the repository
  agent settings: deny reading .env
Ann's machine
  her own settings: her model, her theme
```
