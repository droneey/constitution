---
level: should
fact-type: artefact-has-name
about: {role: artefact, concept: act}
with: []
tightens: null
---

Every pair of **acts** that undo each other takes a verb and its antonym, the same pair throughout.

## Why

A pair that is no verb and its antonym hides one half from the reader who looks for it.

## Examples

```pseudo title="Avoid"
function addLine(cart, line)
function dropLine(cart, line)
function openSubscription(customer)
function killSubscription(subscription)
```

```pseudo title="Prefer"
function addLine(cart, line)
function removeLine(cart, line)
function startSubscription(customer)
function stopSubscription(subscription)
```
