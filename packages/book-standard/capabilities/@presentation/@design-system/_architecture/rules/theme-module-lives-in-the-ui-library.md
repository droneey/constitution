---
level: must
fact-type: value-written-in-artefact
about:
  role: value
  concept: theme
with: []
tightens: null
---

Everything of the **theme** lives in the **folder** `theme/` of
`${parameter.libs}/${parameter.ui-kit-folder}/`, or of the **source folder** of a **library** of
**component primitives**.
That is the **token source**, or the **generated files**
that give the design tokens a **package** supplies their **values**,
the **theme**'s **constants** and **theme modes**, and the **code** that applies them.
The **product**'s own **values** sit there as data,
which that **code** reads without knowing the **product**.
Exempt: a **value** of the **theme** the **program** receives at **run** time.

## Why

The code that applies a theme knows nothing of the product,
so kept in the program's own code it is tied to the program,
and a token kept outside the theme's one home is missed by the tool and the reviewer that look
for every token there.

## Examples

```text title="Avoid"
src/
├── presentation/theme/
│   ├── modes                light, dark and increased contrast
│   └── apply-theme          reads the product's brand
└── libs/ui/theme/
    └── theme.tokens.json
```

```text title="Prefer"
src/libs/ui/theme/
├── theme.tokens.json        the product's values, as data
├── generated/               the values built from it
├── modes                    light, dark and increased contrast
├── constants
└── apply-theme              reads the values, knows no product
```

```text title="Prefer"
src/                         a library of component primitives
├── theme/
│   ├── constants/
│   ├── utils/               applies the theme, knows no product
│   ├── value-objects/
│   └── <surface>
└── <surface>
```
