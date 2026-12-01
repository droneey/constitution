---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: connection
with: []
tightens: null
---

Every **connection** the **program** opens, other than a **local connection**, verifies its peer's identity and its name, never turning that **verification** off. The **verification** is the **program**'s own or that of a proxy its **host** runs for it.

## Why

A connection that skips the peer's identity or its name talks to whoever sits on its path, and reads and changes what passes as that party pleases — zero trust.

## Examples

```pseudo title="Avoid"
# root/run
let database = createStoreClient({
  url: config.ordersDatabaseUrl,
  tls: { verifyPeer: false },
})
```

```pseudo title="Prefer"
# root/run
let database = createStoreClient({
  url: config.ordersDatabaseUrl,
  tls: {
    verifyPeer: true,
    authority: config.databaseAuthority,
  },
})
```
