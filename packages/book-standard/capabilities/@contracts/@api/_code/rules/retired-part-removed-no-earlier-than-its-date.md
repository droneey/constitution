---
level: must
fact-type: activity-changes-artefact
about: {role: artefact, concept: retired-part}
with: []
tightens: null
---

Every **retired part** of a published **API contract** is removed no earlier than the date announced for it.

## Why

A caller that scheduled its move by the announced date breaks on an earlier removal as if none had been announced.

## Examples

```text title="Avoid"
2026-05-01   getOrder "total" retired, removal on 2027-06-01
2026-11-10   getOrder "total" removed
```

```text title="Prefer"
2026-05-01   getOrder "total" retired, removal on 2027-06-01
2027-06-03   getOrder "total" removed
```
