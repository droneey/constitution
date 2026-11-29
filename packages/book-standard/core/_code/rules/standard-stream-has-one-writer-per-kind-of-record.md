---
level: must
fact-type: code-holds-resource
about: {role: resource, concept: resource}
with: []
tightens: null
---

Every **resource** that is a **standard stream** the **program** shares with its **host** has one writer per kind of record it carries.

## Why

Two writers of one resource overwrite each other in an order nobody chose.

## Examples

```pseudo title="Avoid"
# orders/application/use-cases/commands/import-orders.use-case
print("imported " + count + " orders")  # results and progress interleave on standard output

# presentation/bindings/commands/import-orders
print(toJson(report))
```

```pseudo title="Prefer"
# orders/application/use-cases/commands/import-orders.use-case
progress.report({ imported: count })

# presentation/bindings/commands/import-orders
print(toJson(report))  # the one writer of results on standard output
```
