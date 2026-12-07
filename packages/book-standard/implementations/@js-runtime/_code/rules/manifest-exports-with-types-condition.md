---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **package**'s `package.json` is written for its consumers. While others install it from outside its **repository**, such as from a **registry**, each `exports` entry carries `types` first beside `default`, and each **dependency** they install with it takes a caret range. There, each `exports` entry of a built **package** points at what its build writes, never at the **source** it is built from.

## Why

An entry that points at source imports files its consumer never installs, a `types` after `default` is never reached, and a narrow range makes a second copy — package exports and semver.

## Examples

```json title="Avoid"
{
  "name": "@shop/money",
  "exports": {
    ".": {
      "default": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "dependencies": {
    "decimal.js": "10.4.3"
  }
}
```

```json title="Prefer"
{
  "name": "@shop/money",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "dependencies": {
    "decimal.js": "^10.4.3"
  }
}
```
