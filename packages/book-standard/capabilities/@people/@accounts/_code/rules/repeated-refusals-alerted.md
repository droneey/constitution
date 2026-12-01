---
level: should
fact-type: occurrence-causes-occurrence
about:
  role: cause
  concept: occurrence
with: []
tightens: null
---

Every run of failed **sign-ins** or refused **accesses** past a bound the project sets raises an alert. The alert reaches whoever answers for the system's security.

## Why

An attack guessing passwords or probing rights shows as a run of refusals long before it succeeds, and a record nobody is told about is read only after the harm.

## Examples

```text title="Avoid"
failed sign-ins, refused accesses
  recorded  audit records
  alert     none
```

```text title="Prefer"
failed sign-ins, refused accesses
  recorded  audit records
  alert     over 20 for one account or
            100 from one source
            within 10 minutes
  notifies  security on-call
```
