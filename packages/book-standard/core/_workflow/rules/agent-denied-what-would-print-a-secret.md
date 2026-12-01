---
level: must
fact-type: participant-holds-capability
about:
  role: participant
  concept: agent
with: []
tightens: null
---

Every **agent**'s **permissions** explicitly deny it the reading of every **file** and the making of every **program** **call** that would print a **secret** into the **agent's context**.

## Why

An agent that may read such a file or make such a call brings the secret into its context the first time a task leads there, and nothing stops it but the denial.

## Examples

```text title="Avoid"
agent permissions
  allow  read  **
  allow  run   *
```

```text title="Prefer"
agent permissions
  allow  read  **
  deny   read  .env, .env.*, secrets/**
  allow  run   *
  deny   run   print-environment, print-file .env
```
