---
level: must
fact-type: value-has-type
about:
  role: value
  concept: value
with: []
tightens: null
---

Every **value** that may be absent has a **type** that says so.

## Why

A value whose type hides that it may be absent is used without a check,
and fails where it is absent.

## Examples

```pseudo title="Avoid"
type User = {
  name: String,
  managerId: UserId,
}

let manager = findUser(user.managerId)  # a user with no manager fails here
```

```pseudo title="Prefer"
type User = {
  name: String,
  managerId: UserId | <absent>,
}
```
