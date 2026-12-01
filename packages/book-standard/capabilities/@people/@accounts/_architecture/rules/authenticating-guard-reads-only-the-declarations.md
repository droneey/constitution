---
level: must
fact-type: code-makes-decision
about:
  role: code
  concept: code
with: []
tightens: null
---

Every guard that authenticates decides whether an **operation** needs a verified identity only from its **binding unit**'s **declaration**. Exempt: a guard the **calling framework** runs where it fixes the place of **registration**.

## Why

A guard that also reads a list of its own decides each operation's access in two places, so a unit reviewed as protected ships open where the list says otherwise.

## Examples

```pseudo title="Avoid"
# presentation/bindings/authenticate
let openPaths = ["/health", "/webhooks/payments"]

function authenticate(request, binding, tokenVerifier)
  if binding.access is Public or openPaths.includes(request.path) then   # a second place decides
    return Anonymous

  return tokenVerifier.verify(request.bearerToken)
```

```pseudo title="Prefer"
# presentation/bindings/authenticate
function authenticate(request, binding, tokenVerifier)
  if binding.access is Public then
    return Anonymous

  return tokenVerifier.verify(request.bearerToken)
```
