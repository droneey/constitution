---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: agent
with: []
tightens: null
---

While no **person** is present, as when **automation** runs it,
every **agent** acts only within a **standing grant**,
and what lies outside the grant waits for a **person**.

## Why

No one is there to consent to each action,
so an agent without a written grant does whatever the text it reads asks,
with nothing to bound what it reaches — least privilege.

## Examples

```text title="Standing grant"
task:      label and answer the issues opened since the last run
identity:  a token that reaches issues and nothing else
may:       read the repository, label an issue, comment on an issue
bounds:    at most 1 comment per issue, at most 50 issues per run
otherwise: wait for a person
```
