---
level: must
fact-type: artefact-has-artefact
about: {role: counterpart, concept: compiler-configuration}
with: [bun-test]
tightens: null
---

Where the **program**'s **configuration** gives no Bun **types**, the **specs**, such as those bun test runs, are checked by a **compiler configuration** of their own. The **program**'s **configuration** is then `tsconfig.src.json`, which leaves the **specs** out — a browser **program**'s, say — and the **specs** and their **fixtures** are checked by `tsconfig.test.json`, which extends it, adds `types: ["bun"]`, includes only ${parameter.colocated-spec-folder}/ and ${parameter.separate-spec-folder}/, and references `tsconfig.src.json` where that is `composite`, as a **unit** of a workspace is.

## Why

One configuration cannot give the specs Bun's globals and keep them out of the code that ships to a browser; a `composite` project must list every file it compiles, so the specs reach the program's files through its declarations, by the reference, or fail with TS6307.

## Examples

```json title="Avoid"
{
  "compilerOptions": {
    "lib": ["ES2023", "DOM"],
    "types": ["bun"]
  },
  "include": ["src", "__tests__"]
}
```

```json title="Prefer"
{
  "extends": "./tsconfig.src.json",
  "compilerOptions": {
    "types": ["bun"]
  },
  "include": ["__tests__", "tests"],
  "references": [{ "path": "./tsconfig.src.json" }]
}
```
