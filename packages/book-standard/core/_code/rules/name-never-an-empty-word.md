---
level: should
fact-type: name-is-word
about: {role: name, concept: name}
with: []
tightens: null
---

Every **name** says what its thing holds or does, never only an **empty name**, ${parameter.empty-names}, or, for a **function**, an **empty verb**, ${parameter.empty-verbs}. Exempt: the **name** of a **value** whose **shape** the **code** does not know, where the **code** says so; a **handler name**; and an **imposed name**.

## Why

An empty name makes the reader look up what it holds every time, and an empty verb says that a function does something, never what.

## Examples

```pseudo title="Avoid"
let data = findCustomer(customerId)
let result = Invoice.computeTax(invoice)
let info = Customer.getAddress(data)
```

```pseudo title="Prefer"
let customer = findCustomer(customerId)
let tax = Invoice.computeTax(invoice)
let address = Customer.getAddress(customer)
```
