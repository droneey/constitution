---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: code
with: []
tightens: null
---

Every piece of **code** a **language model** writes runs only in isolation,
never in the **program**'s **process** or on its **host**.
A command line it writes is such **code**, and isolation holds no **credential**,
reaches no **network** beyond an allowlist and is bounded in time and in the memory it may allocate.

## Why

Code a language model writes is written by whoever steered the model,
and it runs with every right of the place it runs in.

## Examples

```pseudo title="Avoid"
let report = shell.run(generated.command)
```

```pseudo title="Prefer"
let report = sandbox.run(generated.command, {
  credentials: [],
  network: ["data.example.com"],
  timeout: 30 seconds,
  memory: 512 MB,
})
```
