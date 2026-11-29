---
level: should
fact-type: name-contains-word
about: {role: name, concept: function-name}
with: []
tightens: null
---

Every **function name** that holds the **factory** **word**, ${parameter.factory-word}, names the building of a new **valid value** or **unit** by a **factory** or a **checked constructor**. Exempt: a **handler name** and an **imposed name**.

## Why

A factory's word on a function that does not build a new valid value or unit leaves the caller to read the body before knowing whether a call acts, builds or only finds — command–query separation.

## Examples

```pseudo title="Avoid"
function createOrder(customer, lines) -> OrderPlaced  # an act, named as a factory
function getOrCreateUser(email) -> User
```

```pseudo title="Prefer"
function placeOrder(customer, lines) -> OrderPlaced
function findOrRegisterUser(email) -> User
```
