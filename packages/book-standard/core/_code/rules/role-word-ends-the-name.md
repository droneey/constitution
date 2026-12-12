---
level: should
fact-type: name-ends-with-word
about:
  role: word
  concept: role-word
with: []
tightens: null
---

Every **role word** ends each spelling of its **unit**'s **name**.
These spellings are the **file**'s suffix, as in `order-repository.port`;
the last **word** of the **unit**'s type, as in `OrderRepositoryPort`,
`SqlOrderRepositoryAdapter` or `OrderDto`; and, for a **unit** that is a **folder**,
the last **word** of the **folder**'s **name**, as in `patient-chart-widget/`,
whose **type** is `PatientChartWidget`.
Exempt: the **role word** in each spelling but the **file**'s of the **name** of a **type**
that is itself a thing of the domain, such as `Order`, `Patient`, `Money` or `OrderPlaced`,
whose **file** alone carries it, as `order.aggregate` does;
the **role word** in the **name** of an **error**'s **type**;
and the **role word** in an **imposed name**.

## Why

A name whose last word differs between its file and its type makes its reader guess
whether the two are one thing, and the role word at the place of use, in an argument,
a trace or an editor's tab, is all that tells the role where no folder shows.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/sql-order-repository.adapter
type SqlAdapterOrderRepository implements OrderRepositoryPort

# orders/application/contracts/order-repository.port
interface PortOrderRepository
```

```pseudo title="Prefer"
# orders/infrastructure/database/sql-order-repository.adapter
type SqlOrderRepositoryAdapter implements OrderRepositoryPort

# orders/application/contracts/order-repository.port
interface OrderRepositoryPort
```
