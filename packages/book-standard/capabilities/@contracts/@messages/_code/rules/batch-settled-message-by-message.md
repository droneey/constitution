---
level: should
fact-type: code-uses-value
about: {role: code, concept: message-consumer}
with: []
tightens: null
---

Every **message consumer** that takes **messages** in a batch gives each of them a **settle** of its own. One **failure** neither repeats the **messages** already done nor acknowledges the one that failed.

## Why

A batch settled whole either redelivers its successes on one failure or drops the failure with them.

## Examples

```pseudo title="Avoid"
function onBatch(messages, context)
  try
    for message in messages
      call handle(message, context)
    call ackAll(messages)
  catch error
    call releaseAll(messages)
```

```pseudo title="Prefer"
function onBatch(messages, context)
  for message in messages
    try
      call handle(message, context)
      call message.ack()
    catch error
      call settleFailure(message, error)
```
