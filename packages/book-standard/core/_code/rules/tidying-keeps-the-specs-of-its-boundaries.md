---
level: should
fact-type: activity-changes-artefact
about:
  role: activity
  concept: tidying
with: []
tightens: null
---

Every **tidying** leaves the **specs** of its **boundaries** unchanged, but a **spec** that follows a **boundary** it renames or moves: in any other **spec** of a **boundary** it changes no **case**'s setup or expectation, an expectation that has to change there marking a **change of behaviour**, which ships as one.

## Why

A tidying that also edits its specs can change the behaviour unseen, since the specs that would have caught it changed with it.

## Examples

```text title="Avoid"
refactor: Extract tax calculation

  orders/__tests__/total.test
- expect(total).is(110)
+ expect(total).is(100)
```

```text title="Prefer"
refactor: Move tax to its module

  tax/__tests__/total.test
- import "orders/total"
+ import "tax/total"
  expect(total).is(110)
```
