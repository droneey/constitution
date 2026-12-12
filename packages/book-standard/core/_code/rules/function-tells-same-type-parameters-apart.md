---
level: should
fact-type: function-takes-parameter
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** tells apart the **parameters** that share a **type**,
taking them as one named object or giving each a **type** of its own.
Exempt: an **operation** whose operands play one role, such as a comparison or a combiner,
which takes them in order.

## Why

Two values of one type in a row compile either way round,
so a call that swaps them passes every check and does the wrong thing.

## Examples

```pseudo title="Avoid"
function transfer(
  from: AccountId,
  to: AccountId,
  amount: Money)

# compiles either way round
transfer(bobId, aliceId, amount)
```

```pseudo title="Prefer"
function transfer(request: {
  from: AccountId,
  to: AccountId,
  amount: Money })

transfer({ from: aliceId,
  to: bobId, amount })
```
