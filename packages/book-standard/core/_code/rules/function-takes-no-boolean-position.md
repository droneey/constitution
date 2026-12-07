---
level: should
fact-type: function-takes-parameter
about:
  role: function
  concept: function
with: []
tightens: null
---

Every **function** takes every **boolean** by **name**, as a field of the **call**'s object or a keyword argument where the **language** has them, never by position.

## Why

A bare `true` or `false` at a call site says nothing of what it switches, so a reader opens the function to read the call, and a flag passed the wrong way reads as correct; a function split into two that each say what they do takes no flag at all.

## Examples

```pseudo title="Avoid"
function saveUser(user, shouldNotify)

saveUser(user, true)
```

```pseudo title="Prefer"
function saveUser(user, options)

saveUser(user, { shouldNotify: true })
```
