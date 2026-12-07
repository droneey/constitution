---
level: must
fact-type: code-calls-code
about:
  role: callee
  concept: web-platform-capability
with: []
tightens: null
---

Every **capability of the web platform** beyond the **program**'s **support target**, which a public dataset such as Baseline keeps current, is used only behind a check that the browser has it, with a fallback or a polyfill the **entry file** loads, or, where no check can test it, after a fallback that a browser lacking it keeps.

## Why

A list of versions kept by hand goes stale, and a capability used unchecked breaks the screen in a supported browser that lacks it — progressive enhancement.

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
