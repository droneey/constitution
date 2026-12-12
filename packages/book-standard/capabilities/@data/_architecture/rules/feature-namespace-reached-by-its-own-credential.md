---
level: should
fact-type: credential-carries-permission
about:
  role: credential
  concept: credential
with: []
tightens: null
---

While its **store** grants **access** by **namespace**,
every **credential** through which a **feature**'s own **code** reaches the **feature**'s
**stored records** is granted that **feature**'s **namespace** alone.

## Why

A credential granted every feature's namespace lets a read across features go through unrefused,
so the store holds no line that the import rules draw — least privilege.

## Examples

```text title="Avoid"
credential shop_app
  granted   orders, invoices
  used by   the orders and invoices adapters
```

```text title="Prefer"
credential orders_app
  granted   orders
  used by   the orders adapters

credential invoices_app
  granted   invoices
  used by   the invoices adapters
```
