---
level: must
fact-type: code-holds-resource
about:
  role: resource
  concept: connection
with: []
tightens: null
---

Every **connection** the **program** opens or accepts, other than a **local connection**,
is encrypted, whatever stands at its other end.
That end may be a **store**, a broker, a **user** or another system.
The encryption is the **program**'s own or that of a proxy its **host** runs for it,
the hop between that proxy and the **program** being the **host**'s.
Its encryption uses no protocol version that its standards body has marked outdated.
Exempt: an unencrypted **connection** the **program** accepts
and answers only with a redirect to the same location over the encrypted scheme, or with a refusal,
carrying nothing else.

## Why

A connection inside a private network is still read by whoever reaches that network — zero trust.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/store/client
let client = new StoreClient({
  host: config.ordersDatabaseHost,
  encryption: off,
})
```

```pseudo title="Prefer"
# orders/infrastructure/store/client
let client = new StoreClient({
  host: config.ordersDatabaseHost,
  encryption: required,
  verifyPeer: true,
})
```
