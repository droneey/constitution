---
level: should
fact-type: code-uses-value
about: {role: code, concept: delivery-unit}
with: []
tightens: null
---

Every **delivery unit** presents a **query**'s **answer** that comes as a **sequence** part by part, as each part arrives.

## Why

An answer held back until it is whole keeps its user waiting for what is already known, as a language model's text or a solver's improving answers are.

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
