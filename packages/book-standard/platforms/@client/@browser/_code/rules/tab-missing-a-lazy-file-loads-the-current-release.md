---
level: must
fact-type: code-performs-effect
about: {role: code, concept: tab}
with: []
tightens: null
---

Every **tab** whose lazily loaded file is gone after a release loads the current release. It does so by a full load of the navigation that failed, or by a **release reload** where the file was loaded without a navigation.

## Why

A tab stays open for days across releases, and its next lazy import asks for a hashed file the new release no longer serves, so the screen it opens fails to load.

## Examples

```tsx title="Avoid"
// src/main.tsx
createRoot(rootElement).render(<App />); // a gone lazy file leaves the screen broken
```

```tsx title="Prefer"
// src/main.tsx
// Why: every lazy file of the program loads on a navigation, which the reload repeats
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  location.reload();
});

createRoot(rootElement).render(<App />);
```
