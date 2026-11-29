---
level: should
fact-type: participant-checks-artefact
about: {role: checked, concept: catalogue-message}
with: []
tightens: null
---

Every missing or misspelt key of a **catalogue message** fails the **check**.

## Why

A missing or misspelt key shows the user a raw key instead of text, and only a check finds it before they do.

## Examples

```text title="Avoid"
$ check
lint      passed
types     passed
specs     passed
(cart.emptyTitel shows on screen as is)
```

```text title="Prefer"
$ check
lint      passed
types     passed
specs     passed
messages  cart.emptyTitel, used in
          carts/presentation/bindings/queries/show-cart,
          is in no catalogue: failed
```
