---
level: must
fact-type: run-executes-artefact
about: {role: run, concept: vite-build}
with: [lingui]
tightens: macros-expanded-by-the-lingui-transform
---

The **Vite build** expands Lingui's macros through Lingui's own plugin. It runs `lingui({ macroTransform: true })`, never the `babel` options of another plugin.

## Why

Another plugin can drop its `babel` options without a warning, and a macro left unexpanded throws when it runs.

## Examples

```ts title="Avoid"
export default defineConfig({
  plugins: [
    react({ babel: { plugins: ['@lingui/babel-plugin-lingui-macro'] } }),
    babel({ presets: [reactCompilerPreset()] }),
    lingui(),
  ],
});
```

```ts title="Prefer"
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), lingui({ macroTransform: true })],
});
```
