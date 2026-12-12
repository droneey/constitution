---
level: should
fact-type: code-calls-code
about:
  role: callee
  concept: pipeline-step
with: []
tightens: null
---

Every **pipeline's steps** are run in order by its **runner** alone, and no step calls another.

## Why

A step that calls the next hides the pipeline's order inside its steps, so none is added,
removed or tested alone — pipes and filters.

## Examples

```pseudo title="Avoid"
# import-lines/steps/merge-lines-by-sku
function mergeLinesBySku(lines)
  let merged = groupBy(lines, "sku").map(sumQuantities)

  return applyPrices(merged)

# import-lines/steps/apply-prices
function applyPrices(lines)
  let priced = lines.map(applyListPrice)

  return formatLines(priced)

# import-lines/import-lines
function importLines(lines)
  return mergeLinesBySku(lines)
```

```pseudo title="Prefer"
# import-lines/steps/merge-lines-by-sku
function mergeLinesBySku(lines)
  return groupBy(lines, "sku").map(sumQuantities)

# import-lines/steps/apply-prices
function applyPrices(lines)
  return lines.map(applyListPrice)

# import-lines/import-lines
function importLines(lines)
  let merged = mergeLinesBySku(lines)
  let priced = applyPrices(merged)

  return formatLines(priced)
```
