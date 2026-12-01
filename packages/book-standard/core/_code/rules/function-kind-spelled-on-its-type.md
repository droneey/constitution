---
level: should
fact-type: code-offers-code
about:
  role: offered
  concept: function
with: []
tightens: null
---

Every **parse** of, **conversion** into and **derived value** of a **type** is spelled on that **type**, in the form its **language** gives a **type**'s own **functions**. Exempt: a **parse** or a **conversion** from an **outside system**'s own **shape**, such as a response or a row, though the **text** of one **value**, such as an amount's, is no such **shape**; a rendering of the **value** for a **person**, such as its **text** in a **locale**; and a **conversion** between two **types** whose homes are barred from knowing each other.

## Why

A function that builds a type or answers about it, kept apart from it, is not found where its reader looks, reads as one more helper and is soon written again beside the first, while one reached through its type reads as what it builds.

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
