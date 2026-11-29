---
level: should
fact-type: artefact-has-measure
about: {role: artefact, concept: pointer-target}
with: []
tightens: null
---

While the primary pointer is touch, every **pointer target** is at least 48 × 48 **layout units**, its hit area counted. Exempt: a target WCAG 2.2 exempts under Target Size (Minimum) for a **reason** other than its spacing, such as a **link** inside a sentence or a **control** the **user** agent draws.

## Why

A target near the 40 floor is still missed by a tremor or a thumb stretched across the screen, while 48, about 9 mm, clears every phone platform's default and WCAG's level AAA — WCAG 2.2, Target Size (Enhanced).

## Examples

```pseudo title="Avoid"
# design/tokens
size.target.touch = 40   # the floor, not the aim
```

```pseudo title="Prefer"
# design/tokens
size.target.touch = 48
```
