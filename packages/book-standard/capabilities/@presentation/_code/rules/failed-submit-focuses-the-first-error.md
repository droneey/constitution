---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: occurrence, concept: failure}
with: []
tightens: null
---

Every **failure** of a submit moves focus to the first invalid **field**, or to a summary that links to each.

## Why

A failed submit that leaves focus where it was leaves the person hunting the form for what to fix.

## Examples

```pseudo title="Avoid"
function onSubmit(values)
  let parsed = checkoutForm.parse(values)

  when parsed
    is Invalid then showFieldErrors(parsed.problems)
    is Valid then call placeOrder(parsed.value)
```

```pseudo title="Prefer"
function onSubmit(values)
  let parsed = checkoutForm.parse(values)

  when parsed
    is Invalid then
      showFieldErrors(parsed.problems)
      focusField(parsed.problems.first.field)
    is Valid then call placeOrder(parsed.value)
```
