---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: react-root}
with: []
tightens: null
---

Every **React root** renders inside `StrictMode`.

## Why

Without `StrictMode`, a render that is not pure or an effect that does not clean up passes development and shows first in production; `StrictMode` renders and runs each effect twice while the program is developed — fail fast.

## Examples

```tsx title="Avoid"
createRoot(container).render(<App />);
```

```tsx title="Prefer"
createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```
