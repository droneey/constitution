---
level: must
fact-type: code-maps-value
about: {role: mapper, concept: adapter}
with: []
tightens: outside-shape-mapped-in-the-adapter
---

Every `null` of an **outside format** stays in the **wire models** and their **adapters**. The **adapters** that read and write those models map it to and from `undefined`.

## Why

A `null` that travels inward brings a second absence into code that checks only for `undefined`.

## Examples

```ts title="Avoid"
// src/features/customers/infrastructure/http/customer-api.adapter.ts
const convertToCustomer = (dto: CustomerDto): Customer =>
  restoreCustomer({
    id: CustomerId.create(dto.id),
    phone: dto.phone === null ? null : PhoneNumber.create(dto.phone),
  });
```

```ts title="Prefer"
// src/features/customers/infrastructure/http/customer-api.adapter.ts
const convertToCustomer = (dto: CustomerDto): Customer =>
  restoreCustomer({
    id: CustomerId.create(dto.id),
    ...(dto.phone === null ? {} : { phone: PhoneNumber.create(dto.phone) }),
  });
```
