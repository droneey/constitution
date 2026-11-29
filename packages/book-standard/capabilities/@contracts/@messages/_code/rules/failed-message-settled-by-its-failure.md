---
level: must
fact-type: occurrence-changes-runtime-entity
about: {role: changed, concept: message}
with: []
tightens: null
---

Every **message** whose handling can never succeed goes to its **dead letters** at once, by its **message consumer**'s **handler of last resort**. Such a **message** fails its **parse**, has a **message type** or a version its **message consumer** does not know, or met a **defect** in its handling.

## Why

A poison message retried returns for ever and blocks those behind it.

## Examples

```pseudo title="Avoid"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if error is MessageParseError or error is UnknownMessageTypeError then
    return message.release(after: computeJitteredBackoff(message.deliveryCount))
  ...
```

```pseudo title="Prefer"
# presentation/bindings/settle-message
function settleMessage(message, error, context)
  if error is MessageParseError or error is UnknownMessageTypeError then
    return message.deadLetter(error)
  if checkIsDefect(error) then
    return message.deadLetter(error)
  ...
```
