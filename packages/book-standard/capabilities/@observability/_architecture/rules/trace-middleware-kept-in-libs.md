---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: trace-middleware}
with: []
tightens: null
---

The **trace middleware** is a **module** in ${parameter.libs}/ that knows nothing of the **product**.

## Why

A middleware written into the product proves its choice between the caller's trace id and a new one only through the product's specs, and one that reaches the logging library itself spreads that library beyond the root.

## Examples

```text title="Avoid"
src/
└── presentation/http/
    └── trace-middleware   imports the logging library
                           and the orders feature
```

```text title="Prefer"
src/
├── libs/
│   └── trace-middleware/  knows no feature, no logging library
└── root/
    └── http               wraps every route with it
```
