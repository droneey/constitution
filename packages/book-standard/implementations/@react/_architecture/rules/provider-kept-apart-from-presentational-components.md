---
level: should
fact-type: code-lies-in-artefact
about:
  role: code
  concept: provider
with: []
tightens: null
---

Every **provider** lives in `${parameter.provider}/`, never among the **presentational components**.

## Why

A provider filed among the presentational components is read as one of them,
so its reader looks for markup it never renders and for data and callbacks it never takes,
and it changes beside them though it changes for another reason,
when what the components below it use changes — the common closure principle.

## Examples

```text title="Avoid"
src/libs/ui/components/
├── button/
└── theme-provider/          supplies the theme, renders only its children
```

```text title="Prefer"
src/libs/ui/
├── components/
│   └── button/
│       ├── button.tsx
│       └── <surface>
└── providers/
    └── theme-provider/
        ├── theme-provider.tsx
        └── <surface>
```

```text title="Prefer"
src/<framework>/             the framework's folder module of a library
├── components/
├── providers/
│   └── theme-provider/
│       ├── theme-provider.tsx
│       └── <surface>
└── <surface>
```
