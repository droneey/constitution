---
level: must
fact-type: code-calls-code
about:
  role: callee
  concept: web-platform-capability
with: []
tightens: null
---

Every **page** enhances progressively above a **support target** a public dataset keeps current, never above a list of browser versions. One such target is Baseline widely available. Every **capability of the web platform** beyond it is used only behind a check that the browser has it, with a fallback or a polyfill the **entry file** loads. Exempt: a **capability of the web platform** no check can test, such as a new at-rule of a stylesheet, which is used after a fallback that a browser lacking it keeps when it drops the at-rule.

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
