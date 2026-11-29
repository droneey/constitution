---
level: must
fact-type: run-executes-artefact
about: {role: artefact, concept: package}
with: [workspace]
tightens: unit-compiled-by-its-own-options
---

Each **package** is a `composite` project that emits only its **declarations** and lists in `references` every **package** of the workspace it imports. It emits them, with its `.tsbuildinfo`, into its **declaration cache** tsc-cache.${parameter.generated-file-folder}/.

## Why

A package that compiles another's files checks them by its own options instead of theirs. `tsc -b` checks each package an importer references first, by that package's own options, and the importer reads its declarations from that package's declaration cache; without the reference the importer compiles the other's source by its own options, or fails with TS6307 on a file outside its project.

## Examples

```json title="Avoid"
{
  "compilerOptions": {
    "noEmit": true
  }
}
```

```json title="Prefer"
{
  "compilerOptions": {
    "composite": true,
    "emitDeclarationOnly": true,
    "outDir": "tsc-cache.gen",
    "tsBuildInfoFile": "tsc-cache.gen/tsconfig.tsbuildinfo"
  }
}
```

```json title="Avoid"
{
  "compilerOptions": { "composite": true },
  "include": ["src"]
}
```

```json title="Prefer"
{
  "compilerOptions": { "composite": true },
  "include": ["src"],
  "references": [{ "path": "../billing" }]
}
```
