---
level: should
fact-type: artefact-has-name
about: {role: artefact, concept: event-callback}
with: []
tightens: null
---

Every **event callback** is named `on<Event>` for the **event** it answers. It is never named by an action verb, a `handle` **name** or a bare past tense such as `submitted`.

## Why

A callback named for an action states what its caller will do, which the component cannot know, and names that differ by component turn one event into several words.

## Examples

```pseudo title="Avoid"
component CartLine({ line, deleteFromCart, handleQuantity, saved })

CartLine(line: line, deleteFromCart: removeLine, handleQuantity: changeQuantity, saved: showSaved)
```

```pseudo title="Prefer"
component CartLine({ line, onRemove, onQuantityChange, onSave })

CartLine(line: line, onRemove: removeLine, onQuantityChange: changeQuantity, onSave: showSaved)
```
