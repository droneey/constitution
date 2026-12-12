---
level: must
fact-type: call-carries-value
about:
  role: value
  concept: token
with: []
tightens: null
---

No **token** a caller presents is ever sent on to another system.
A **call** onward carries the **program**'s own **credential** for that system,
or a **token** issued for that system by an exchange that keeps the caller's identity.

## Why

A forwarded token turns the program into a confused deputy and erases its audit trail.

## Examples

```pseudo title="Avoid"
# invoices/infrastructure/ledger/ledger.adapter
function createLedger({ httpClient })
  return {
    postEntry: function(entry, context)
      return httpClient.post("/entries", entry, {
        authorization: context.actor.token   # the caller's own token, sent on
      })
  }
```

```pseudo title="Prefer"
# invoices/infrastructure/ledger/ledger.adapter
function createLedger({ httpClient, tokenExchange })
  return {
    postEntry: function(entry, context)
      let token = tokenExchange.exchange(context.actor.token, { audience: LedgerAudience })

      return httpClient.post("/entries", entry, { authorization: token })
  }
```
