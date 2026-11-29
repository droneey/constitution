---
level: should
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: security-policy}
with: []
tightens: null
---

Every **public repository**'s **security policy** says how soon a report gets its first answer.

## Why

A finder who does not know when to expect an answer takes silence for refusal and goes public before the fix ships.

## Examples

```text title="Avoid"
SECURITY.md

## Reporting
Report a vulnerability through the
repository's private reporting.
We will get back to you.
```

```text title="Prefer"
SECURITY.md

## Reporting
Report a vulnerability through the
repository's private reporting.
You get a first answer within
3 working days.
```
