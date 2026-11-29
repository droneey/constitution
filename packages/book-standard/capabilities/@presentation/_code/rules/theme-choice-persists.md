---
level: should
fact-type: value-held-in-runtime-entity
about: {role: value, concept: theme-mode}
with: []
tightens: null
---

Every **theme mode** its **user** chooses persists across **runs** and visits.

## Why

A choice lost on reload is a choice the user makes every visit.

## Examples

```pseudo title="Avoid"
function chooseThemeMode(mode)
  call setThemeMode(mode)  # forgotten on the next visit
```

```pseudo title="Prefer"
let THEME_MODE_KEY = "theme-mode"

function chooseThemeMode(mode)
  call preferences.write(THEME_MODE_KEY, mode)
  call setThemeMode(mode)
```
