---
level: must
fact-type: run-executes-artefact
about:
  role: artefact
  concept: package
with: []
tightens: unit-compiled-by-its-own-options
---

Every TypeScript workspace is checked by `tsc -b` project references.
Each **package** is `composite`, emits only declarations into its **declaration cache**,
`.tsc-cache.${parameter.generated-file-folder}/`, which every other **tool** leaves out,
and references what it imports.
The **compiler** checks `${parameter.source-folder}/`,
`${parameter.build-code-folder}/` and `${parameter.separate-spec-folder}/`.
While the program's configuration lacks Bun types, the specs have `tsconfig.test.json`,
which extends `tsconfig.src.json`, and `tsconfig.json` extends `tsconfig.src.json`,
holds no files and references both.
`tsconfig.src.json` then leaves the **specs** out, and `tsconfig.test.json` adds `types: ["bun"]`,
includes only `${parameter.colocated-spec-folder}/` and `${parameter.separate-spec-folder}/`,
and references `tsconfig.src.json` where that is `composite`.

## Why

A bundler checks no types, another package's source checked by the importer's options fails wrongly,
and editors and Bun read only `tsconfig.json` — TypeScript project references.

## Examples

```json title="Avoid"
{
  "compilerOptions": {
    "noEmit": true
  },
  "include": [
    "src"
  ]
}
```

```json title="Prefer"
{
  "compilerOptions": {
    "composite": true,
    "emitDeclarationOnly": true,
    "outDir": ".tsc-cache.gen",
    "tsBuildInfoFile": ".tsc-cache.gen/tsconfig.tsbuildinfo"
  },
  "include": [
    "src"
  ],
  "references": [
    {
      "path": "../billing"
    }
  ]
}
```

```json title="Avoid"
{
  "extends": "./tsconfig.src.json",
  "compilerOptions": {
    "types": [
      "bun"
    ]
  },
  "include": [
    "src",
    "__tests__"
  ]
}
```

```json title="Prefer"
{
  "extends": "./tsconfig.src.json",
  "files": [],
  "include": [],
  "references": [
    {
      "path": "./tsconfig.src.json"
    },
    {
      "path": "./tsconfig.test.json"
    }
  ]
}
```
