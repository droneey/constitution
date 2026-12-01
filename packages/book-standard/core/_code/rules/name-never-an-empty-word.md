---
level: should
fact-type: name-is-word
about:
  role: name
  concept: name
with: []
tightens: null
---

Every **name** says what its thing holds or does, never only an **empty name**, ${parameter.empty-names}, or, for a **function**, an **empty verb**, ${parameter.empty-verbs}. Every **name** is spelled in whole **words**, with no **abbreviation** the business does not already use, and a **text** search for it finds its own uses, not a crowd of other **words** that contain it. Every **name**'s grammatical number is the number of **values** it holds: a **collection**'s **name** is plural and an item's singular, destructured **names** included, and every **type name**, an **enumeration**'s included, is singular. Every **name** of a **type**, a **function**, a variable, a **constant**, an **enumeration** or an **enumeration**'s **member** takes the case its **language**'s convention sets for that kind. Every **member name** says what sets its **member** apart and never repeats the **name** of the **type** or the object its **member** belongs to, while a **name** a **module** exports keeps the **name** of the object it belongs to. Every **event**'s **name** says what happened, in the past tense. Exempt: from the first sentence, the **name** of a **value** whose **shape** the **code** does not know, where the **code** says so, a **handler name** and an **imposed name**; from the third, the **name** of a **type** whose **value** is a **collection**.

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
