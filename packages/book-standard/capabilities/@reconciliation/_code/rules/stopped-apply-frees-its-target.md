---
level: must
fact-type: code-releases-resource
about: {role: resource, concept: lock}
with: []
tightens: null
---

Every **lock** on a **reconciliation target** ends by itself once its **reconciliation apply** stops, a killed one's included.

## Why

A reconciliation apply is broken off sooner or later, and a lock that needs clearing by hand afterwards turns one failure into an outage; a lock that ends by itself is also the only kind core lets a reconciliation apply hold across its calls to the managed world.

## Examples

```pseudo title="Avoid"
# sites/infrastructure/state/target-locks.adapter
function acquire(target, context)
  if stateBucket.exists(buildLockKey(target), context) then
    return <absent>

  call stateBucket.write(buildLockKey(target), { runId }, context)  # outlives a killed run

  return { target, runId }
```

```pseudo title="Prefer"
# sites/infrastructure/state/target-locks.adapter
function acquire(target, context)
  return stateBucket.writeIfAbsent(buildLockKey(target), {
    runId,
    expiresAt: clock.readTime() + LEASE_DURATION
  }, context)

function renew(lease, context)
  call stateBucket.update(buildLockKey(lease.target), {
    expiresAt: clock.readTime() + LEASE_DURATION
  }, { runId: lease.runId }, context)
```
