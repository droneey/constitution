---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: endpoint
with: []
tightens: null
---

Every **endpoint** whose key the **program** pins is pinned to at least two keys. One of them is a backup not yet in use.

## Why

A pinned key that must be replaced otherwise cuts every copy of the program that pinned it off that endpoint until the copy is updated, and an installed app waits for its user to update it.

## Examples

```pseudo title="Avoid"
let pins = {
  "api.shop.example": {
    current: "sha256/9n6ZbyFq1RbqQ0kUq3c0VbVf3pHq2c9oT0cA8Yt2r1E=",
  },
}
```

```pseudo title="Prefer"
let pins = {
  "api.shop.example": {
    current: "sha256/9n6ZbyFq1RbqQ0kUq3c0VbVf3pHq2c9oT0cA8Yt2r1E=",
    backup: "sha256/Lm4xQe7Tz0YbJ2pNw8aK5dRf1sUv3hGc6oB9iZyX0tA=",
  },
}
```
