---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every queue kept in the **program**'s own **store** claims each **message** in one conditional **write**, committed before the **work** begins. The **write** is an update conditional on the **message**'s **state**, or one that takes a row **lock** skipping claimed rows, never a **read** and a later **write** of its status.

## Why

Two message consumers that read the same status both claim the message, and a claim kept open through the work holds its transaction across whatever the work calls — competing message consumers.

## Examples

```pseudo title="Avoid"
function claimNext(jobs, workerId)
  let job = jobs.findFirst({ status: "pending" })

  call jobs.update(job.id, { status: "claimed", claimedBy: workerId })
  return job
```

```pseudo title="Prefer"
function claimNext(jobs, workerId)
  return jobs.updateFirst(
    where: { status: "pending" },
    set: { status: "claimed", claimedBy: workerId, leaseUntil: clock.readTime() + jobLease },
  )
```
