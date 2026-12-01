---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: agent
with: []
tightens: null
---

No **agent** force-pushes to any **version-control branch**, which replaces its shared **repository history**.

## Why

Repository history others have fetched is theirs as much as the agent's, and a rewrite of it is lost work nobody asked for.

## Examples

```text title="Avoid"
agent: the branch diverged from the remote,
       so I force-pushed my version over it.
```

```text title="Prefer"
agent: the branch diverged from the remote:
       it holds two commits I do not have.
       Shall I rebase onto them, or will you?
```
