---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: request-state
with: []
tightens: null
---

Every **request state** that may be used once is consumed on the server when it returns.

## Why

A state checked only by its seal and its expiry is used again as many times as its holder sends it within its life.

## Examples

```pseudo title="Avoid"
function openRefundApproval(raw, call, context)
  let state = openRefundState(raw, call, context)

  return state.approval
```

```pseudo title="Prefer"
function openRefundApproval(raw, call, context)
  let state = openRefundState(raw, call, context)

  if not usedRequestStates.consume(state.nonce, until: state.expiresAt) then
    throw new RequestStateRefusedError()

  return state.approval
```
