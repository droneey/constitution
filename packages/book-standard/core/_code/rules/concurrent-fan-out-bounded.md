---
level: must
fact-type: occurrence-has-measure
about: {role: occurrence, concept: work}
with: []
tightens: null
---

All **work** started concurrently over a **collection** runs at most a set number at a time.

## Why

An unbounded fan-out over a large collection exhausts connections, memory or the quota of the system it calls, far from the code that started it.

## Examples

```pseudo title="Avoid"
function remindAll(users)
  await all(users.map(sendReminder))
```

```pseudo title="Prefer"
function remindAll(users)
  await forEachConcurrently(users, {
    limit: maxConcurrentSends,
    run: sendReminder,
  })
```
