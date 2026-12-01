---
level: must
fact-type: artefact-has-measure
about:
  role: artefact
  concept: toast
with: []
tightens: null
---

Every **toast** that closes by itself pauses while the pointer rests on it or it has focus.

## Why

A toast that closes while it is read or reached for takes its words with it before a slow reader or a keyboard user is done.

## Examples

```pseudo title="Avoid"
toast.show("Address saved", {
  duration: tokens.time.toast,
  isPausedOnHover: false,   # closes under the reader's pointer
  isPausedOnFocus: false
})
```

```pseudo title="Prefer"
toast.show("Address saved", {
  duration: tokens.time.toast,
  isPausedOnHover: true,
  isPausedOnFocus: true
})
```
