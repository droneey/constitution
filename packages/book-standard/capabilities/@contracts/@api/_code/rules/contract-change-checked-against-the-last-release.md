---
level: must
fact-type: participant-checks-artefact
about: {role: checked, concept: api-contract}
with: []
tightens: null
---

Every published **API contract**'s check against its last release passes a removal only of what was retired and is past its announced date.

## Why

The program cannot count the callers it does not deploy, so a removal judged by who still seems to call breaks a caller nobody saw, while the announced date is the one promise every caller was given.

## Examples

```text title="Avoid"
$ contract check --against 4.2.0
removed: getOrder answer field "total"
         no calls seen in 30 days
passed
```

```text title="Prefer"
$ contract check --against 4.2.0
removed: getOrder answer field "total"
         retired, removal date 2027-06-01 not reached
failed
```
