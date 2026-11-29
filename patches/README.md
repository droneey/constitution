# Patches

Bun applies these through `patchedDependencies` in the root `package.json`.

## `@swc/core@1.16.20`

The `Visitor` of `@swc/core` has no case for `UsingDeclaration`, so `dependency-cruiser` with `"parser": "swc"` throws `Unknown statement type: UsingDeclaration` on TypeScript `using` and `await using`. The patch adds that case to `Visitor.visitStatement`.

Drop it, with its `patchedDependencies` entry and the `@swc/core` devDependency of each workspace that sets `"parser": "swc"`, once TypeScript 7.1 is stable and `dependency-cruiser` is 18.9 or later with `"parser": "tsc"`.
