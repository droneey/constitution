---
level: should
fact-type: code-lies-in-artefact
about: {role: code, concept: route}
with: []
tightens: null
---

Every **route**'s **code** is split by TanStack **Router**'s **bundler plugin**. A project that registers TanStack **Router**'s own **bundler plugin** sets `autoCodeSplitting: true` on it.

## Why

A split written by hand is forgotten on the next route, whose code then loads with every screen, and the plugin's option is off by default (TanStack Router, file-based routing reference).

## Examples

```ts title="Avoid"
export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react' }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
```

```ts title="Prefer"
export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
});
```
