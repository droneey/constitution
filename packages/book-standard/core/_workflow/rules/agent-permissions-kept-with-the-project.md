---
level: should
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: agent-limit
with: []
tightens: null
---

Every **limit the project sets on its agents**, what they are denied included, lives in the project's **files**, the same for every **person**. Exempt: each **person**'s **own settings**, which stay on that **person**'s machine.

## Why

Limits kept on each machine differ, so one person's agent runs without a limit another's holds, and nobody sees the gap.

## Examples

```text title="Avoid"
Ann's machine
  agent settings: deny reading .env
Bo's machine
  agent settings: none
```

```text title="Prefer"
the repository
  agent settings: deny reading .env,
                  the same for every person
each person's machine
  their own settings only
```
