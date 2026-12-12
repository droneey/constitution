---
level: must
fact-type: occurrence-reported-to-participant
about:
  role: participant
  concept: user
with: []
tightens: null
---

Every **user** a **security incident** reaches is told of it and of what to do.

## Why

Users left unaware keep using what is compromised and cannot protect themselves,
and the EU's Cyber Resilience Act obliges the maker to inform them.

## Examples

```text title="Avoid"
Mon 10:00  told: 4.2 is exploited
Mon 18:00  early warning to the authority
Wed 09:00  notification to the authority
Wed 12:00  4.2.1 released, notes say
           "stability fixes"
```

```text title="Prefer"
Mon 10:00  told: 4.2 is exploited
Mon 18:00  early warning to the authority
Wed 09:00  notification to the authority
Wed 12:00  4.2.1 released; every 4.2 user
           told in the app and by mail:
           update to 4.2.1, or turn off sync
```
