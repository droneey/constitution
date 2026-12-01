---
level: should
fact-type: function-returns-value
about:
  role: function
  concept: query
with: []
tightens: null
---

Every **query** whose **answer** comes in parts returns it as a **sequence**. It holds for the **findings** of a lint over many **files** and for what an **outside system** yields as it runs in a **run** that only reads. Every **delivery unit** presents such an **answer** part by part, as each part arrives.

## Why

An answer held back until it is whole, by the query or by what presents it, keeps its user waiting for what is already known, as a language model's text or a solver's improving answers are.

## Examples

```pseudo title="Avoid"
# catalogue/application/use-cases/queries/lint-product-pages.use-case
function createLintProductPages({ productPages })
  return function(input, context): List<Finding>
    let findings = []

    for page in call productPages.list(input.folder, context)
      findings.addAll(lintPage(page))

    return findings
```

```pseudo title="Prefer"
# catalogue/application/use-cases/queries/lint-product-pages.use-case
function createLintProductPages({ productPages })
  return function(input, context): Sequence<Finding>
    for page in call productPages.list(input.folder, context)
      for finding in lintPage(page)
        yield finding
```
