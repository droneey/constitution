---
level: should
fact-type: artefact-justified-by-need
about:
  role: artefact
  concept: generic-feature
with: []
tightens: null
---

Every **generic feature** models only what is its own, what no **library** or **outside system** it can take already does.

## Why

A generic subdomain built where one could be taken spends the effort the core domain needed — the distillation of the core domain.

## Examples

```text title="Avoid"
features/notifications/          generic
└── domain/
    ├── email-template/          a template engine of its own
    ├── delivery-retry/          retries and bounces of its own
    └── recipient-preference/
```

```text title="Prefer"
features/notifications/          generic
├── domain/
│   └── recipient-preference/
└── infrastructure/
    └── mail-provider/           templates, retries and bounces taken from the provider
```
