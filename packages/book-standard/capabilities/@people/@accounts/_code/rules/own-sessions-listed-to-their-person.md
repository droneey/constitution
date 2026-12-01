---
level: should
fact-type: participant-holds-capability
about:
  role: participant
  concept: person
with: []
tightens: null
---

Every **person** can see their own active **sessions**.

## Why

A person who sees no list of their sessions cannot notice a sign-in they never made.

## Examples

```text title="Avoid"
Account settings
  Email      ana@example.com
  Password   [Change password]
```

```text title="Prefer"
Account settings
  Email      ana@example.com
  Password   [Change password]

  Where you're signed in
    Laptop browser, Krakow   this device
    Phone app, Warsaw        2 hours ago
    Tablet browser, Lagos    yesterday
```
