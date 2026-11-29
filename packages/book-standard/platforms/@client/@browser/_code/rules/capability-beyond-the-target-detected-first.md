---
level: must
fact-type: code-calls-code
about: {role: callee, concept: web-platform-capability}
with: []
tightens: null
---

Every **capability of the web platform** beyond the **support target** is used only behind a check that the browser has it. The check comes with a fallback, or with a polyfill the **entry file** loads.

## Why

A browser the program supports but that lacks the capability would otherwise break the screen that uses it — progressive enhancement.

## Examples

```ts title="Avoid"
export const showCheckoutStep = (render: () => void): void => {
  document.startViewTransition(render); // throws where the browser lacks it
};
```

```ts title="Prefer"
export const showCheckoutStep = (render: () => void): void => {
  if (!("startViewTransition" in document)) {
    render();
    return;
  }
  document.startViewTransition(render);
};
```
