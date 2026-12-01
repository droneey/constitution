---
level: must
fact-type: occurrence-has-quality
about:
  role: occurrence
  concept: access
with: []
tightens: null
---

Every **access** no rule grants is denied.

## Why

Access open by default is open wherever someone forgot a rule — fail-safe defaults.

## Examples

```pseudo title="Avoid"
let denied = {
  Viewer: [RefundOrder, CancelOrder]
}

function checkIsPermitted(actor, action)
  return not (denied[actor.role] or []).includes(action)   # a new role or action is allowed
```

```pseudo title="Prefer"
let granted = {
  Viewer: [ViewOrder],
  Clerk: [ViewOrder, RefundOrder, CancelOrder]
}

function checkIsPermitted(actor, action)
  return (granted[actor.role] or []).includes(action)
```
