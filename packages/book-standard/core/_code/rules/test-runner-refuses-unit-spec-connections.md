---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: unit-spec}
with: []
tightens: null
---

Once for all **unit specs**, the **test runner** refuses every connection a **unit spec** opens, by replacing each **call** that opens one with one that fails or by running the **specs** where no **network** is reachable.

## Why

A unit spec that reaches a server by mistake passes while the server answers and fails at random later, far from the mistake, and a refusal each spec must remember is the one a new spec forgets.

## Examples

```pseudo title="Setup"
# src/__tests__/setup
for each connect in [openHttpConnection, openSocket, connectDatabase]
  replace connect with function(target)
    throw new NetworkRefusedError({ target })
```
