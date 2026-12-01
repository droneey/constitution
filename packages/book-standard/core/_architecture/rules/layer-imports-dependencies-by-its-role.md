---
level: must
fact-type: code-imports-dependency
about:
  role: importer
  concept: code
with: []
tightens: null
---

All **production code** of the **kernel**, a **domain layer** or an **application layer** imports neither a **framework** nor an effectful **dependency**. The **production code** of a **domain layer** or of the **kernel** imports no **format library** either.

## Why

A framework or an effectful dependency imported wherever it is handy spreads its volatility into layers that should change only with the business, and a format library in the domain ties the business to one encoding — the dependency rule.

## Examples

```text title="Tree"
src/
├── <entry>                 any
├── root/                   any
├── composition/            any
├── features/orders/
│   ├── presentation/       any
│   ├── application/        no framework, no effectful dependency
│   ├── domain/             no framework, no effectful dependency, no format library
│   └── infrastructure/     any
├── kernel/                 no framework, no effectful dependency, no format library
├── shared/                 any
├── infrastructure/         any
└── libs/                   any
```
