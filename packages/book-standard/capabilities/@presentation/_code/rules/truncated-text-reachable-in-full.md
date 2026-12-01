---
level: should
fact-type: participant-reads-artefact
about:
  role: artefact
  concept: text
with: []
tightens: null
---

All **text** cut to fit can be read in full. **Text** truncated or clamped to a number of lines can be read on its own **screen**, in a view that expands it, or in a tooltip that keyboard and touch reach as well.

## Why

The part cut off is often the one that tells two items apart, and a user who cannot read it cannot choose between them.

## Examples

```pseudo title="Avoid"
let COLLAPSED_LINES = 3

component ProductDescription({ text })
  return Text(text, maxLines: COLLAPSED_LINES)
```

```pseudo title="Prefer"
let COLLAPSED_LINES = 3

component ProductDescription({ text })
  let [isExpanded, setIsExpanded] = state(false)

  return Stack(
    Text(text, maxLines: if isExpanded then <absent> else COLLAPSED_LINES),
    Button(
      label: if isExpanded then "Show less" else "Show the full description",
      onPress: function() setIsExpanded(not isExpanded)
    )
  )
```
