---
level: must
fact-type: knowledge-recorded-in-artefact
about:
  role: artefact
  concept: suppression
with: []
tightens: null
---

Every hadolint **suppression**'s **reason** stands in a **comment** of its own, after a second `#` or on the line above the **suppression**. It is never written after the code inside the **suppression**.

## Why

A suppression with words after its code silences nothing, so the finding stays reported, and a reason written there is dropped to make the suppression work.

It states for its own case what suppression-states-its-reason demands in general; that rule stays in the `code` slice, and since the slices of one book are independent, this rule no longer `tightens` it.

## Examples

```dockerfile title="Avoid"
# hadolint ignore=DL3059 the build layer is cached apart from the install
RUN npm run build
```

```dockerfile title="Prefer"
# Why: the build layer is cached apart from the install layer
# hadolint ignore=DL3059
RUN npm run build
```
