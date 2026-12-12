---
level: should
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: third-party-content
with:
- people
tightens: null
---

All **third-party content** waiting for **processing consent** leaves a placeholder
that says what loading it shares and with whom.

## Why

A person who clicks a bare placeholder decides without knowing what loading the content costs them.

## Examples

```pseudo title="Avoid"
BlockedContent(
  description: "This content is blocked.",
  action: Button(label: "Load video", onPress: loadVideo)
)
```

```pseudo title="Prefer"
BlockedContent(
  description: "Loading this video sends your IP address and a cookie to VideoHost.",
  action: Button(label: "Load video", onPress: loadVideo)
)
```
