---
level: should
fact-type: artefact-lies-in-artefact
about: {role: artefact, concept: component-primitive}
with: []
tightens: null
---

Every **component primitive** is shown in every **component variant**, state and **theme mode**, in one place people and screenshot **specs** both see.

## Why

A component variant nobody renders breaks unseen, and a component primitive shown piecemeal, or nowhere, leaves a review and a screenshot nothing whole to compare.

## Examples

```pseudo title="Avoid"
showcase "Button"
  Button(label: "Save", variant: Primary)
```

```pseudo title="Prefer"
showcase "Button"
  for mode in [Light, Dark]
    for variant in [Primary, Secondary, Danger]
      for state in [Idle, Hovered, Focused, Pressed, Disabled, Busy]
        Button(label: "Save", variant: variant, forcedState: state, mode: mode)
```
