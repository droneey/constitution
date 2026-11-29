---
level: should
fact-type: artefact-has-artefact
about: {role: artefact, concept: component-primitive}
with: []
tightens: null
---

Every **component primitive** accepts what its caller passes to its **element**. It merges that with its own attributes and **handlers**. What the caller passes includes its attributes, its **handlers** and its reference, or the **platform**'s modifier.

## Why

Without it every caller wraps or forks the component primitive for one attribute — the open–closed principle.

## Examples

```pseudo title="Avoid"
# ui/button
component Button({ label, onPress })
  return NativeButton(style: buttonStyle, onPress: onPress, Text(label))
```

```pseudo title="Avoid"
# ui/button
component Button({ label, ref, ...elementProps })
  return NativeButton(
    ...elementProps,
    ref: ref,
    style: buttonStyle,  # drops the caller's style
    Text(label)
  )
```

```pseudo title="Prefer"
# ui/button
component Button({ label, ref, ...elementProps })
  return NativeButton(
    ...elementProps,
    ref: ref,
    style: mergeStyles(buttonStyle, elementProps.style),
    Text(label)
  )
```
