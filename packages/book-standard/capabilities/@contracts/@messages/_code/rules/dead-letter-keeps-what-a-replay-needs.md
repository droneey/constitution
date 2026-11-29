---
level: must
fact-type: value-holds-value
about: {role: whole, concept: dead-letter}
with: []
tightens: null
---

Every **dead letter** keeps its **message** whole, with the cause of its last **failure**. That is the **message**'s body, its headers and its count of **attempts**, and the code and the cause of the **failure**.

## Why

A dead letter without its cause cannot be diagnosed, and one without its body or headers cannot be replayed.

## Examples

```pseudo title="Avoid"
call deadLetters.add({
  messageId: message.id,
  error: error.message,
})
```

```pseudo title="Prefer"
call deadLetters.add({
  body: message.body,
  headers: message.headers,
  deliveryCount: message.deliveryCount,
  failure: { code: error.code, cause: describeCause(error) },
})
```
