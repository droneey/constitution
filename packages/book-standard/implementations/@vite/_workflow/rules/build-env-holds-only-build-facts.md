---
level: must
fact-type: artefact-reaches-artefact
about: {role: reached, concept: shipped-artefact}
with: [deployment]
tightens: environment-setting-reaches-the-artefact-from-its-host
---

The bundle, a **shipped artefact**, reads from the build only the facts of the build itself. `import.meta.env` carries only such facts, such as its mode and its version, never a **setting** that differs by environment, and the bundle's **code** never reads `process.env`.

## Why

Vite writes `import.meta.env` into the bundle at build time, so a setting read there would need a build for each environment, and it writes the build's `process.env.NODE_ENV` and leaves every other name undefined, so a read of `process.env` is a value of the build or nothing.

## Examples

```ts title="Avoid"
const apiUrl = import.meta.env.VITE_API_URL;
```

```ts title="Prefer"
const release = { mode: import.meta.env.MODE, version: import.meta.env.VITE_APP_VERSION };
const { apiUrl } = await loadPublicConfig();
```
