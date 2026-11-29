---
level: should
fact-type: code-performs-effect
about: {role: code, concept: program}
with: []
tightens: null
---

Every graphic the **program** draws stays sharp at any pixel density. A canvas is scaled by `devicePixelRatio`, and an icon is SVG.

## Why

A canvas sized in layout pixels holds one device pixel per layout pixel and is stretched on a dense screen, while an SVG icon is drawn at whatever density it meets.

## Examples

```ts title="Avoid"
canvas.width = width;
canvas.height = height; // stretched on a dense screen
```

```ts title="Prefer"
const ratio = window.devicePixelRatio;

canvas.width = Math.round(width * ratio);
canvas.height = Math.round(height * ratio);
canvas.style.width = `${String(width)}px`;
canvas.style.height = `${String(height)}px`;
context.scale(ratio, ratio);
```
