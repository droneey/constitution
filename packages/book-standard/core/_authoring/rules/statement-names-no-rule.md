---
level: must
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: statement
with: []
tightens: null
---

No **statement** names a **rule** by its **slug**.

## Why

A rule is served, lowered and turned off by its id alone, so a statement that leans on another rule's id points its reader at a rule the project may have turned off or never been handed; the link between two rules is `tightens`, which the checker and the delivery read.

## Examples

```md title="Avoid"
<!-- core/_code/rules/suppression-states-its-reason.md -->
Every **suppression** states its **reason**, as comment-is-of-a-known-kind asks.
```

```md title="Prefer"
<!-- core/_code/rules/suppression-states-its-reason.md -->
Every **suppression** states its **reason**.
```
