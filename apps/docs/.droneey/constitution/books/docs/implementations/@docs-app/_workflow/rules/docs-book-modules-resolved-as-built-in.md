---
level: must
fact-type: book-standard/run-executes-artefact
about:
  role: run
  concept: book-standard/check
with: []
tightens: null
---

The **check** of the docs app resolves `virtual:book/pages` and `virtual:book/bodies`, the modules its `bookModules` Vite plugin serves from the book's pages built in memory, as modules the build provides.

## Why

No file holds the book's pages: the plugin builds them from the model when Vite asks for them, so a resolver that reads only files reports the site's imports of them as unresolvable.

## Examples

```json title="Prefer"
{
  "options": {
    "builtInModules": {
      "add": ["virtual:book/bodies", "virtual:book/pages"]
    }
  }
}
```
