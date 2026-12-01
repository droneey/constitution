---
level: should
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: obligation
with: []
tightens: null
---

Every **obligation** is stated in one **rule**. A **rule** of another **chapter** that needs it refers to that **rule** or tightens it by its `tightens`, never states it again. Exempt: a qualifier, such as a scope or an **exemption**.

## Why

An obligation stated in two rules drifts apart in their wording and their levels, gives its reader two answers and takes two overrides to lower — a single source of truth.

## Examples

```md title="Avoid"
<!-- languages/@typescript/_code/rules/outside-call-has-a-timeout.md -->
Every **call across a process boundary** has a **timeout**, passed as
an `AbortSignal`.
```

```md title="Prefer"
<!-- languages/@typescript/_code/rules/timeout-passed-as-an-abort-signal.md, tightens: outside-call-has-a-timeout -->
Every **timeout** of a **call across a process boundary** is passed as
an `AbortSignal`.
```
