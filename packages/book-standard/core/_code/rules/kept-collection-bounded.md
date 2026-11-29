---
level: must
fact-type: value-has-measure
about: {role: value, concept: collection}
with: []
tightens: null
---

Every **collection** the **program** keeps beyond one **operation** as its working **state**, such as a cache, a queue, a buffer or a table of sessions, has a bound, in its memory or in a **store**. At its bound it evicts, refuses or makes its producer wait. Exempt: the records of the business the **program** exists to keep, such as its orders or its accounts.

## Why

A collection that only grows works on test data and takes the process down when the data grows, far from the code that filled it.

## Examples

```pseudo title="Avoid"
# root/sessions
let sessions = new Map()
let signIn = createSignIn({ sessions })
```

```pseudo title="Prefer"
# root/sessions
let sessions = new BoundedMap({
  maxEntries: maxSessions,
  whenFull: evictLeastRecentlyUsed,
})
let signIn = createSignIn({ sessions })
```
