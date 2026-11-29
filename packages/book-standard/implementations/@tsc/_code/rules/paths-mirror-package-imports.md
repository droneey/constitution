---
level: must
fact-type: artefact-lies-in-artefact
about: {role: container, concept: compiler-configuration}
with: [js-runtime]
tightens: alias-declared-in-package-imports
---

The `paths` of the **compiler configuration** `tsconfig.json` repeat the aliases of `imports` word for word, and only them.

## Why

A runtime resolves an alias through `imports`, or a `#/` alias only through `paths`, and the compiler, by its release and its resolution mode, through `paths`, so an alias declared in one alone resolves in the editor and fails at run time, or the reverse.

## Examples

```jsonc title="Avoid"
{
  "compilerOptions": {
    "paths": {
      "#src/*": ["./src/*"],
      "@/*": ["./src/*"] // no such alias in the imports of package.json
    }
  }
}
```

```jsonc title="Prefer"
{
  "compilerOptions": {
    "paths": {
      "#src/*": ["./src/*"]
    }
  }
}
```
