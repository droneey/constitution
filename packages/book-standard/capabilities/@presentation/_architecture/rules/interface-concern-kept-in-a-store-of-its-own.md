---
level: should
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: state
with: []
tightens: null
---

Each part of the **interface**'s **state** that every **screen** shares and
that the **interface** owns, such as the **theme**, the notices or whether a session exists,
lives in a **state store** of its own, which holds that part alone.

## Why

Two concerns in one state store change and notify their readers together,
and one concern spread over several stores shows two screens two themes or two lists of notices —
a single source of truth.

## Examples

```pseudo title="Avoid"
let appStore = createStore({
  themeMode: system.readPreferredThemeMode(),
  notices: [],
  hasSession: false
})
```

```pseudo title="Prefer"
let themeStore = createStore({ mode: system.readPreferredThemeMode() })
let noticeStore = createStore({ notices: [] })
let sessionStore = createStore({ hasSession: false })
```
