---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

Every **library**'s **code** that reaches a **framework** lies in a **folder module** of its own, named after that **framework**. It binds a **library** whose **code** knows nothing of a **product** and that also holds **code** that reaches no **framework**. Where the **code** reaches several **frameworks**, one built on another, the **folder module** is named after the one built on the others.

## Why

Framework code spread over a library's other folder modules ties every caller to that framework, so a program on another framework, or on none, cannot take the library's framework-free parts without it, and a folder named otherwise does not tell its reader which framework the code that imports it takes on.

## Examples

```text title="Avoid"
src/                              a library that knows no product
├── retries/
│   ├── utils/
│   │   ├── backoff.utils
│   │   └── retry-middleware.utils    reaches the framework
│   └── <surface>
└── <surface>
```

```text title="Prefer"
src/                              a library that knows no product
├── retries/
│   ├── utils/
│   │   └── backoff.utils             reaches no framework
│   └── <surface>
├── <framework>/
│   ├── utils/
│   │   └── retry-middleware.utils
│   └── <surface>
└── <surface>
```
