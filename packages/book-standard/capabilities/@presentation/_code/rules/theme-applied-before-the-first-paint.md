---
level: should
fact-type: value-has-measure
about:
  role: value
  concept: theme-mode
with: []
tightens: null
---

Every **theme mode**, the **user**'s choice or the system's preference, is applied before the **interface**'s first paint.

## Why

A theme mode applied after the first paint flashes the wrong one at every load.

## Examples

```pseudo title="Avoid"
component App()
  onMounted(function()
    applyThemeMode(resolveThemeMode(preferences.read(THEME_MODE_KEY), system)))

  return AppShell()
```

```pseudo title="Prefer"
function start()
  applyThemeMode(resolveThemeMode(preferences.read(THEME_MODE_KEY), system))

  render(App())
```
