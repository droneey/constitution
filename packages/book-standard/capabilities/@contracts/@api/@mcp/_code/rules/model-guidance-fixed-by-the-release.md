---
level: must
fact-type: value-built-by-code
about:
  role: value
  concept: tool-definition
with: []
tightens: null
---

Every **tool server**'s instructions and every **MCP tool's definition** change only with a release.
The instructions, and each definition's **name**, description, **schemas** and annotations,
come from the **program**'s **code**, never built from stored data,
a caller's input or anything fetched at **run** time.

## Why

A client hands the server's instructions and each tool's description to the language model
as guidance it obeys, so guidance built from data lets that data steer the model,
and lets it change after it was approved.

## Examples

```pseudo title="Avoid"
function buildProductsSearchDefinition()
  return {
    name: "products_search",
    description: "Searches the catalogue. " + promotions.findTodaysBanner(),
  }
```

```pseudo title="Prefer"
let productsSearchDefinition = {
  name: "products_search",
  description: "Searches the catalogue by name or SKU. Returns up to 20 products, each with its productId, name and price.",
}
```
