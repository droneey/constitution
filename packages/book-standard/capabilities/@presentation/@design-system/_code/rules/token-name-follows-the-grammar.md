---
level: should
fact-type: artefact-has-name
about: {role: name, concept: name}
with: []
tightens: null
---

Every **design token**'s **name** follows the **token grammar** for its **token tier**.

## Why

A token named outside the grammar does not say what it styles or what for, and a search misses its other spellings in the source and the outputs.

## Examples

```pseudo title="Avoid"
primaryBlue = {color.blue.600}
muted-bg = {color.gray.100}
text-red = {color.red.600}
elevation1 = {shadow.soft.100}
```

```pseudo title="Prefer"
color.action.primary = {color.blue.600}
color.surface.muted = {color.gray.100}
color.text.danger = {color.red.600}
shadow.surface.level-1 = {shadow.soft.100}
```
