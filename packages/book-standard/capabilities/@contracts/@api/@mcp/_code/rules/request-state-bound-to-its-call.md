---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: request-state
with: []
tightens: null
---

Every **request state**, a `requestState`, that steers **access** or an **MCP tool**'s **behaviour** carries its caller, a short expiry and the **request** it belongs to. Each is checked when the state returns.

## Why

A sealed state the client cannot change can still be replayed later or handed to another caller, and acts for whoever does.

## Examples

```pseudo title="Avoid"
function sealRefundState(call, context)
  return aeadSeal(requestStateKey, { orderId: call.arguments.orderId })
```

```pseudo title="Prefer"
let requestStateLifetime = 5 minutes

function sealRefundState(call, context)
  return aeadSeal(requestStateKey, {
    orderId: call.arguments.orderId,
    callerId: context.actor.userId,
    toolCall: hash(call.name, call.arguments),
    expiresAt: clock.readTime() + requestStateLifetime,
  })

function openRefundState(raw, call, context)
  let state = aeadOpen(requestStateKey, raw)

  if state is <absent>
      or state.callerId is not context.actor.userId
      or state.toolCall is not hash(call.name, call.arguments)
      or state.expiresAt < clock.readTime() then
    throw new RequestStateRefusedError()

  return state
```
