---
level: must
fact-type: process-receives-value
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** reaches a **process** only by a way no other **user** of the machine reads, its **standard input**, a file only its **user** can read, **environment variables** built for it or a **secret** **store** the **process** reads itself, never as a **command-line argument**.

## Why

A process's arguments are read by every user of the machine through its process listing, and are kept in shell histories and the logs of the tools that start it.

## Examples

```pseudo title="Avoid"
call runProgram("deploy", ["--token", deployToken])
```

```pseudo title="Prefer"
call runProgram("deploy", ["--token-stdin"], stdin: deployToken)
```
