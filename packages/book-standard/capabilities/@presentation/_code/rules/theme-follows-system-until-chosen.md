---
level: should
fact-type: code-uses-value
about: {role: code, concept: interface}
with: []
tightens: null
---

Every **interface** shows the **theme mode** the system prefers until its **user** chooses one.

## Why

An interface that ignores the system's preference shows a light screen to a user who asked every program for a dark one.

## Examples

```pseudo title="Avoid"
function resolveThemeMode(stored)
  return stored ?? Light
```

```pseudo title="Prefer"
function resolveThemeMode(stored, system)
  return stored ?? system.readPreferredThemeMode()
```
