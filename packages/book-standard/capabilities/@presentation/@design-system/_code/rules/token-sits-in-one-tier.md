---
level: should
fact-type: value-has-type
about: {role: value, concept: design-token}
with: []
tightens: null
---

Every **design token** sits in one **token tier** and holds only what that **token tier** holds.

## Why

A token that mixes token tiers is read where a raw value should not be and changed by what should not reach it, so a change of theme reaches into the components.

## Examples

```pseudo title="Avoid"
color.blue.600 = "#2457f5"
color.action.primary = "#2457f5"
color.red.danger = "#d92d20"
```

```pseudo title="Prefer"
color.blue.600 = "#2457f5"
color.red.600 = "#d92d20"
color.action.primary = {color.blue.600}
color.text.danger = {color.red.600}
```
