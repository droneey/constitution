---
level: must
fact-type: artefact-lies-in-artefact
about:
  role: artefact
  concept: entrypoint
with: []
tightens: null
---

Every part of the **app** that the system runs apart from it and
that starts the **app**'s **composition root**,
such as an extension shown on the home screen or the lock screen, a share or notification extension,
or a watch **app**, is an **artefact** of its own under `${parameter.entrypoint}/`,
as an **entrypoint**.
Exempt: such a part written in another **language** than the **app**,
or built by a build of its own, apart from the **app**'s, which is a **package** of its own.

## Why

An extension is built and run apart from the app,
so one that is no artefact of its own drags the app's screens into an artefact
that needs none of them.

## Examples

```text title="Avoid"
src/
├── App.swift
├── root/
└── presentation/
    └── screens/
        ├── OrderListScreen.swift
        └── OrderStatusWidget.swift
```

```text title="Prefer"
src/
├── App.swift
├── root/
├── presentation/
│   └── screens/
│       └── OrderListScreen.swift
└── entrypoints/
    └── order-status-widget/
        ├── OrderStatusWidget.swift
        └── OrderStatusWidgetBundle.swift
```
