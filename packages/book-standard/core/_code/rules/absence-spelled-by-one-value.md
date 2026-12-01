---
level: must
fact-type: value-written-in-format
about:
  role: value
  concept: absence
with: []
tightens: null
---

Every **absence** is spelled by one **value**, the same throughout, and no other **value**, such as an empty **string**, a minus one or a zero date, stands for it. An empty **collection** is empty, never absent. Exempt: an **absence** whose spelling an **outside format**, or an API the **code** calls, imposes.

## Why

Two spellings of absence make every check ask twice, and a stand-in value passes for a real one.

## Examples

```pseudo title="Avoid"
type Customer = {
  middleName: String | <absent>,
  loyaltyPoints: Int | <absent>,
}

let guest = Customer({ middleName: "", loyaltyPoints: -1 })
```

```pseudo title="Prefer"
type Customer = {
  middleName: String | <absent>,
  loyaltyPoints: Int | <absent>,
}

let guest = Customer({ middleName: <absent>, loyaltyPoints: <absent> })
```
