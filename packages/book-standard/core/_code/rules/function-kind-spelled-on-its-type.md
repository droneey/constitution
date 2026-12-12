---
level: should
fact-type: code-offers-code
about:
  role: offered
  concept: function
with: []
tightens: null
---

Every **parse** of a **type** from the **text** of one **value**,
and every **derived value** of a **type** that needs nothing but that **type**'s **value**,
is spelled on that **type**, in the form its **language** gives a **type**'s own **functions**.

## Why

A function that builds a type or answers about it, kept apart from it,
is not found where its reader looks,
reads as one more helper and is soon written again beside the first,
while one reached through its type reads as what it builds.

## Examples

```pseudo title="Avoid"
type Money = { amount: Decimal, currency: Currency }

function parseMoney(text) -> Money | InvalidMoneyError
function getMinorUnits(money) -> Int
```

```pseudo title="Prefer"
type Money = { amount: Decimal, currency: Currency }
  function parse(text) -> Money | InvalidMoneyError
  function getMinorUnits(money) -> Int
```
