---
level: must
fact-type: code-registers-code
about:
  role: registered
  concept: custom-property
with: []
tightens: null
---

Every **custom property** that is animated
or transitioned is registered by `@property` with its syntax,
its inheritance and a valid initial **value**.

## Why

An unregistered property is plain text to the browser: it jumps instead of animating,
and a value of the wrong type passes until it breaks the declaration that reads it.

## Examples

```css title="Avoid"
@layer components {
  .upload-progress {
    --upload-progress-angle: 0deg;
    background: conic-gradient(var(--color-action) var(--upload-progress-angle), transparent 0);
    transition: --upload-progress-angle 300ms ease-out;
  }
}
```

```css title="Prefer"
@property --upload-progress-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

@layer components {
  .upload-progress {
    background: conic-gradient(var(--color-action) var(--upload-progress-angle), transparent 0);
    transition: --upload-progress-angle 300ms ease-out;
  }
}
```
