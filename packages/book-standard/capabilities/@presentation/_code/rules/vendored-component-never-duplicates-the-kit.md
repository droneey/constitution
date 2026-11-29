---
level: should
fact-type: artefact-copies-artefact
about: {role: copy, concept: component}
with: []
tightens: null
---

No **component** is installed as **source** where the **program**'s own **components** already hold an equivalent.

## Why

A second component for the same need splits the program's look and behaviour in two, and the code that came in stays foreign until someone changes it.

## Examples

```text title="Avoid"
ui/
├── date-picker/
│   └── date-picker
└── vendored/
    └── calendar-picker/   # a second date picker, copied in
        └── calendar-picker
```

```text title="Prefer"
ui/
└── date-picker/
    └── date-picker
```
