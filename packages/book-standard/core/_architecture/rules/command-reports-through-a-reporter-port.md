---
level: should
fact-type: code-reports-through-port
about:
  role: reporter
  concept: command
with: []
tightens: null
---

Every **command** reports its progress and what it did, such as a fix's count of the **files** it fixed or what an **outside system** yields in a **run** that acts, through the **progress reporter**: to its **user**, or to its **operator** where no **user** called it, as for a **reaction**.

## Why

A command returns nothing, so a report it prints or keeps to itself, as a language model's text in a run whose tools write, either decides for every interface how it is shown or never reaches its user — command–query separation.

## Examples

```pseudo title="Avoid"
# catalogue/application/use-cases/commands/fix-product-pages.use-case
function createFixProductPages({ productPages })
  return function(input, context)
    let fixed = call productPages.fixAll(input.folder, context)

    print("Fixed " + fixed.count + " pages")
```

```pseudo title="Prefer"
# catalogue/application/use-cases/commands/fix-product-pages.use-case
function createFixProductPages({ productPages, progressReporter })
  return function(input, context)
    let fixed = call productPages.fixAll(input.folder, context)

    call progressReporter.report(context, FixedPages({ count: fixed.count }))
```
