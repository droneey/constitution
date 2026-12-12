---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: holder
  concept: output
with: []
tightens: secret-kept-out-of-output
---

Every **secret** in what a **reconciliation run** writes is held only as a reference to it,
never as its **value**.
That holds wherever the **output** lands, in a rendered file,
the **reconciliation plan** and the **reconciliation run**'s **state** alike.
The reference is the **config file**'s **secret reference** or,
for a **secret** the **reconciliation apply** generated, its **name** in the **secret** **store**.

## Why

A rendered file, a reconciliation plan or a state record is read by whoever reads where it lands,
and a secret resolved into it leaks with every copy.

## Examples

```text title="Avoid"
# .sitectl/rendered/buckets
bucket invoices
  region: eu-central
  access-key: <the key itself>
```

```text title="Prefer"
# .sitectl/rendered/buckets
bucket invoices
  region: eu-central
  access-key: secret-store:buckets/invoices-access-key
```
