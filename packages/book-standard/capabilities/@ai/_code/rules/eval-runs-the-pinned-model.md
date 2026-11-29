---
level: must
fact-type: eval-measures-model-task
about: {role: eval, concept: eval}
with: []
tightens: null
---

Every **eval** runs with the **model snapshot** and the **settings** the **program** pins for its **model task**.

## Why

An eval run with another model or other settings measures a program that never ships.

## Examples

```pseudo title="Avoid"
let triageTicketCall = {
  model: "writer-2025-06-01",
  temperature: 0.2,
}

let result = runEval(triageTicketEval, {
  model: "writer-2026-09-15",
  temperature: 0,
})
```

```pseudo title="Prefer"
let triageTicketCall = {
  model: "writer-2025-06-01",
  temperature: 0.2,
}

let result = runEval(triageTicketEval, triageTicketCall)
```
