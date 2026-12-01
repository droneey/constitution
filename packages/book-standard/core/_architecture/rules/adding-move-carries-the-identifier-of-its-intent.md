---
level: must
fact-type: function-takes-parameter
about:
  role: function
  concept: aggregate-move
with: []
tightens: null
---

Every **aggregate move** that adds to a **value** or takes from it, as a deposit or a seat added to a booking does, carries the **identifier** of its **intent** in its input.

## Why

An adding move told from the next by its amount alone cannot be told from its own retry, so the aggregate either takes a retried deposit twice or drops a second real one — the idempotency key.

## Examples

```pseudo title="Avoid"
# wallets/domain/wallet/transitions/wallet.transitions
function deposit(wallet, amount: Money)
  return { ...wallet, balance: Money.add(wallet.balance, amount) }
```

```pseudo title="Prefer"
# wallets/domain/wallet/transitions/wallet.transitions
function deposit(wallet, { depositId, amount })
  if depositId in wallet.depositIds then
    return wallet

  return {
    ...wallet,
    balance: Money.add(wallet.balance, amount),
    depositIds: wallet.depositIds + [depositId],
  }
```
