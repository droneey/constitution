---
level: must
fact-type: code-releases-resource
about:
  role: resource
  concept: resource
with: []
tightens: null
---

Every **resource** the **code** acquires, a handle, a connection, a **lock** or a subscription,
is released on every **way out**, a **failure**'s included.
One that outlives the block of **code** that acquired it is released by the owner that holds it.
Where the **language** has a scoped form of release,
a **resource** whose life is one block of **code** is released by it.

## Why

A release written only on the path that succeeds leaks on the first failure,
and the leak shows far from its cause.

## Examples

```pseudo title="Avoid"
function exportInvoices(path, invoices)
  let file = files.open(path)
  file.write(formatCsv(invoices))
  file.close()
```

```pseudo title="Prefer"
function exportInvoices(path, invoices)
  using file = files.open(path)

  file.write(formatCsv(invoices))
```

```pseudo title="Avoid"
# root/database
let pool = openPool(databaseUrl)
let placeOrder = createPlaceOrder({ pool })
# nothing closes the pool when the program stops
```

```pseudo title="Prefer"
# root/database
let pool = openPool(databaseUrl)
let placeOrder = createPlaceOrder({ pool })

onStop(() -> pool.close())
```
