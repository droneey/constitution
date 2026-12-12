---
level: should
fact-type: artefact-refers-to-artefact
about:
  role: referrer
  concept: link
with: []
tightens: null
---

Every **link** between two **files** of the **repository** is a **path**,
never an **address** on the service that hosts it.
The **path** is relative to the linking **file** or to the **repository**'s root.
Exempt: a **link** in a **file** that a **registry**
or another service shows apart from the **repository**, such as a **package**'s **readme**,
which is an **address**.

## Why

A path works on every branch, fork, clone and mirror,
while an address points at one branch on the service that hosts the repository,
and goes stale when the branch or the service moves.

## Examples

```text title="Avoid"
# docs/orders.md
See the [refund flow](https://forge.example/shop/blob/main/docs/refunds.md).
```

```text title="Prefer"
# docs/orders.md
See the [refund flow](./refunds.md).
```
