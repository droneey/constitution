---
level: must
fact-type: value-has-measure
about:
  role: value
  concept: answer
with: []
tightens: answer-bounded-in-size
---

Every **MCP tool**'s **answer** is bounded far below a **language model**'s context window, in tokens or characters, by a maximum the project sets.

## Why

An answer that fills the language model's context pushes out its task.

## Examples

```pseudo title="Avoid"
function searchOrders(args, context)
  let orders = orderQueries.search(args.query, context)

  return toolResult({ orders: orders })
```

```pseudo title="Prefer"
let maxToolAnswerCharacters = 20000

function searchOrders(args, context)
  let orders = orderQueries.search(args.query, context)
  let page = fitWithin(orders, maxToolAnswerCharacters)

  return toolResult({ orders: page.items, nextCursor: page.nextCursor })
```
