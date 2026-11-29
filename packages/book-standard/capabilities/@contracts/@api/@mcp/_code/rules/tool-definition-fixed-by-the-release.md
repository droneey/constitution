---
level: must
fact-type: value-built-by-code
about: {role: value, concept: tool-definition}
with: []
tightens: null
---

Every **MCP tool's definition** changes only with a release. Its **name**, description, **schemas** and annotations come from the **program**'s **code**; none is built from stored data, a caller's input or anything fetched at **run** time.

## Why

A language model obeys what a description says, so a description built from data lets that data steer the model, and lets a definition change after it was approved.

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
