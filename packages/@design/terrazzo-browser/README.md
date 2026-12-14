# Terrazzo build of the browser kit

`@droneey/design-terrazzo-browser`:
the Terrazzo config and plugins
that build `@droneey/design-browser`'s token files from `@droneey/design-tokens`.
The kit's `terrazzo.config.ts` only hands it the folders.

```ts
export default createTerrazzoConfig({
  constantsDir: 'src/theme/constants/',
  outDir: new URL('./', import.meta.url),
  tailwindDir: 'src/integrations/tailwind/',
  themeDir: 'src/theme/',
});
```

| File | Holds |
|---|---|
| `<themeDir>theme.gen.css` | every token once on `:root`, a colour that differs by mode as `light-dark()` |
| `<tailwindDir>tailwind.gen.css` | the Tailwind theme, each name reading the token's variable |
| `<constantsDir>tokens.gen.ts` | the tokens a prop or a script reads as a number of pixels |

Each folder lies under `outDir`, the kit's own folder taken from its config's place.
`@terrazzo/cli` and `@terrazzo/parser` are peers: the kit runs Terrazzo.
