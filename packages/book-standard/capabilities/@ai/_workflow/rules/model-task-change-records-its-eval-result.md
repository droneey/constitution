---
level: should
fact-type: change-includes-artefact
about: {role: change, concept: change}
with: []
tightens: null
---

Every **change** to a **model task**'s **prompt**, **model tools**, **model snapshot** or **settings** records its **eval**'s result in its **description**.

## Why

A reviewer who cannot see the scores a change moved accepts it blind, and a later regression cannot be traced to the change that caused it.

## Examples

```text title="Avoid"
Tighten the ticket triage prompt

Sends requests for a refund to returns.
```

```text title="Prefer"
Tighten the ticket triage prompt

Sends requests for a refund to returns.

Eval: triage-ticket on writer-2025-06-01
  prompt v13 (accepted)   0.86 ± 0.02
  prompt v14              0.91 ± 0.02
  paired difference      +0.05 ± 0.01
```
