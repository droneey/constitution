---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: file
with: []
tightens: null
---

Every **file** of a kind the vocabulary names carries its kind's **mark**. Every **mark of a kind** marks only **files** of that kind. Every **file** of **test code** in a **folder of specs** is of such a kind: a **spec**, a **fake**, a **contract suite**, **fixtures**, a **golden file**, a **snapshot** or an **example**. Exempt: from the first sentence, a **generated file** that sits in its kind's marked **folder**, and a **generated file** or **folder** whose **name** the **tool** that writes it fixes, such as a native project a generator writes or a compiler's cache **folder**; from the third, a **file** a **test runner**, the **language** or another **tool** reads by its **name**, such as a runner's setup **file**.

## Why

A file named off its kind, or marked as a kind it is not, makes a reader and a tool take one kind for the other, so a tool misses it, runs it or skips it as what it is not, as a spec that never runs or a generated file left in the checks.

## Examples

```text title="Tree"
features/invoices/
├── application/contracts/
│   ├── payment.port
│   └── __tests__/
│       ├── payment.fake
│       └── payment.suite
├── application/use-cases/commands/
│   ├── issue-invoice.use-case
│   └── __tests__/
│       ├── issue-invoice.use-case.test
│       └── issue-invoice.fixtures
└── infrastructure/pdf/
    ├── invoice-pdf.adapter
    ├── pdf-api.gen
    └── __tests__/
        ├── invoice-pdf.adapter.integration.test
        └── invoice.golden.pdf
```
