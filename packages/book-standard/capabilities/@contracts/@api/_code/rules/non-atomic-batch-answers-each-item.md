---
level: should
fact-type: function-returns-value
about: {role: function, concept: batch-operation}
with: []
tightens: null
---

Every **batch operation** that is not atomic answers the outcome of each item, in the order of the **API request**. That outcome is the item's result or its problem.

## Why

A caller of a half-applied batch otherwise cannot tell which items to retry.

## Examples

```text title="Avoid"
importProducts answer
{ "imported": 2, "failed": 1 }
```

```text title="Prefer"
importProducts answer
{
  "items": [
    { "result": { "productId": "prd-1" } },
    { "problem": { "code": "product.sku-taken", "sku": "MUG-12" } },
    { "result": { "productId": "prd-3" } }
  ]
}
```
