---
level: should
fact-type: failure-carried-by-value
about: {role: carrier, concept: error}
with: []
tightens: null
---

Every usage **error** for a missing answer names the **flag** that gives it.

## Why

An error that names no flag leaves its caller to search the help for the way to give the answer.

## Examples

```text title="Avoid"
$ shop stores create --no-input
error: a store name is required
$ echo $?
2
```

```text title="Prefer"
$ shop stores create --no-input
error: a store name is required
Give it with --store <name>, as in: shop stores create --store berlin
$ echo $?
2
```
