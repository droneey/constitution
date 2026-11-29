---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: message}
with: []
tightens: null
---

Every **message** a **message consumer** takes returns to its **message broker** for a later delivery once its lease expires unsettled. Such a **message broker** includes a queue the **program** keeps in its own **store**.

## Why

A message taken with no lease is stranded for good when the message consumer that took it stops before it settles it.

## Examples

```pseudo title="Avoid"
function takeNext(jobs, workerId)
  return jobs.updateFirst(
    where: { status: "pending" },
    set: { status: "taken", takenBy: workerId },
  )
```

```pseudo title="Prefer"
let jobLease = 2 minutes

function takeNext(jobs, workerId)
  return jobs.updateFirst(
    where: { status: "pending" }
      or { status: "taken", leaseUntil: before(clock.readTime()) },
    set: { status: "taken", takenBy: workerId, leaseUntil: clock.readTime() + jobLease },
  )
```
