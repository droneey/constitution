# Patches

Bun applies these through `patchedDependencies` in the root `package.json`.

## `@swc/core@1.16.20`

The `Visitor` of `@swc/core` has no case for `UsingDeclaration`,
so `dependency-cruiser` with `"parser": "swc"` throws `Unknown statement type: UsingDeclaration` on
TypeScript `using` and `await using`.
The patch adds that case to `Visitor.visitStatement`.

Drop it, with its `patchedDependencies` entry and the `@swc/core` devDependency of each workspace
that sets `"parser": "swc"`, once `depcruise` runs under Bun with `"parser": "tsc"`:
[#450](https://github.com/droneey/constitution/issues/450) says what it waits for.
Until then keep `dependency-cruiser` below 18.8:
18.9.1 never exits under Bun beside TypeScript 7.1.2, whichever parser it is set to.

## `bundlewatch@1.2.0`

`bundlewatch` imports the default export of `glob` 7,
while the root `resolutions` hold `glob` at 14, which has none,
so the command throws `does not have an export named 'default'` before it measures anything.
The patch calls the named `globSync` instead.

Drop it, with its `patchedDependencies` entry,
once a `bundlewatch` release depends on `glob` 9 or later.
