---
level: must
fact-type: artefact-refers-to-artefact
about: {role: referrer, concept: compiler-configuration}
with: [bun-test]
tightens: null
---

Where the **specs**, such as those bun test runs, have a **configuration** of their own, the **compiler configuration** `tsconfig.json` extends `tsconfig.src.json`, holds no **files** (`files` and `include` empty) and references both.

## Why

An editor reads only `tsconfig.json`, and through its references opens each file with its own configuration; Bun's transpiler reads only `tsconfig.json` too, so without the `extends` a spec loses the program's transpiler options, such as its decorators.

## Examples

```json title="Avoid"
{
  "extends": "./tsconfig.src.json",
  "include": ["src", "__tests__"]
}
```

```json title="Prefer"
{
  "extends": "./tsconfig.src.json",
  "files": [],
  "include": [],
  "references": [{ "path": "./tsconfig.src.json" }, { "path": "./tsconfig.test.json" }]
}
```
