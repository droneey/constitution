# Terrazzo build of the command-line kit

`@droneey/design-terrazzo-cli`:
the Terrazzo config and plugin
that build `@droneey/design-cli`'s terminal theme from `@droneey/design-tokens`.
The kit's `terrazzo.config.ts` only hands it the folder.

```ts
export default createTerrazzoConfig({
  constantsDir: 'src/theme/constants/',
  outDir: new URL('./', import.meta.url),
});
```

It writes `<constantsDir>theme.gen.ts`, both modes' themes in one module:
the accent roles as steps of the accent's scale, the scale and the opaque roles of text in hex,
the durations in milliseconds and the insets and gaps in pixels.
The folder lies under `outDir`, the kit's own folder taken from its config's place.
`@terrazzo/cli` is a peer: the kit runs Terrazzo.
