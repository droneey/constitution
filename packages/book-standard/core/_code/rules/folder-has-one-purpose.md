---
level: should
fact-type: artefact-has-concern
about:
  role: artefact
  concept: folder
with: []
tightens: null
---

Every **folder** holds one purpose, said in one phrase without "and".

## Why

A folder of two purposes gives a new file two places to go,
until nobody can say which place a file takes.

## Examples

```text title="Avoid"
invoices/
└── pdf-and-mail/
    ├── invoice-pdf
    └── invoice-mail
```

```text title="Prefer"
invoices/
├── pdf/
│   └── invoice-pdf
└── mail/
    └── invoice-mail
```
