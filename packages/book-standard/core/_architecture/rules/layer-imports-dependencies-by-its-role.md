---
level: must
fact-type: code-imports-dependency
about: {role: importer, concept: code}
with: []
tightens: null
---

All **code** imports only the installed **dependencies** its **folder**'s role admits: the **edge** any, the **application layer** none, the **domain layer** and the **kernel** none but a **format library**, and every other **folder** only a **dependency** whose **chapter** gives it a home there. A **dependency** with no home is imported only at the **edge**. Exempt: **test code**.

## Why

A dependency imported wherever it is handy spreads its volatility into layers that should not change with it, while one table by role holds every dependency, those nobody wrote a rule for included.

## Examples

```text title="Tree"
src/
├── <entry>                 any dependency: the edge
├── root/                   any dependency: the edge
├── composition/            only one whose chapter gives it a home here
├── features/orders/
│   ├── presentation/       only one whose chapter gives it a home here
│   ├── application/        none
│   ├── domain/             none but a format library
│   └── infrastructure/     any dependency: the edge
├── kernel/                 none but a format library
├── shared/                 only one whose chapter gives it a home here
├── infrastructure/         any dependency: the edge
└── libs/                   any dependency: the edge
```
