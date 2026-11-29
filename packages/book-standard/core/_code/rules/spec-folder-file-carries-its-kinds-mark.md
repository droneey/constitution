---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: test-code}
with: []
tightens: null
---

Every **file** of **test code** in a **folder of specs** carries the **mark** of its kind: a **spec**, a **fake**, a **contract suite**, **fixtures**, a **golden file**, a **snapshot** or an **example**. Exempt: a **file** a **test runner**, the **language** or another **tool** reads by its **name**, such as a runner's setup **file**.

## Why

A test runner finds a spec by its mark, so a spec in a folder of specs that carries none never runs and what it should prove goes unchecked, while a fake or fixtures there with no mark are what neither a reader nor a tool can tell from such a spec.

## Examples

```text title="Avoid"
orders/__tests__/
├── place-order.use-case.test
├── order-repository        a fake
└── orders                  the fixtures
```

```text title="Prefer"
orders/__tests__/
├── place-order.use-case.test
├── order-repository.fake
└── orders.fixtures
```
