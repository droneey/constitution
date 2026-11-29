---
level: must
fact-type: value-written-in-artefact
about: {role: value, concept: design-token}
with: []
tightens: null
---

Every **design token** of the **design system** is declared in its **token source**.

## Why

Tokens kept apart for a design tool and for each platform drift apart, so a screen no longer matches its design or the same screen on another platform — a single source of truth.

## Examples

```text title="Avoid"
libs/ui/theme/
├── web-colors               the web's values, kept by hand
├── mobile-colors            the mobile app's, copied from them
└── design-tool-library      the design tool's, exported apart
```

```text title="Prefer"
libs/ui/theme/
├── theme.tokens.json        every token
└── generated/               built from it for each platform and the design tool
```
