---
level: must
fact-type: knowledge-recorded-in-artefact
about: {role: artefact, concept: schedule}
with: []
tightens: null
---

Every **schedule** set in a local **time** states what it does in the hour a change of clock skips or repeats.

## Why

A daily job set in local time runs twice or not at all on the night the clocks change, unless its schedule says which.

## Examples

```pseudo title="Avoid"
# reports/presentation/jobs/send-daily-digest
schedule("send-daily-digest", {
  at: "02:30",
  zone: "Europe/Kyiv"
}, run)
```

```pseudo title="Prefer"
# reports/presentation/jobs/send-daily-digest
schedule("send-daily-digest", {
  at: "02:30",
  zone: "Europe/Kyiv",
  whenSkipped: runAtTheFirstInstantAfter,
  whenRepeated: runOnTheFirstOnly
}, run)
```
