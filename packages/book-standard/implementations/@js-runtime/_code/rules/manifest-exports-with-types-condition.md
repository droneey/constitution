---
level: must
fact-type: artefact-has-artefact
about:
  role: artefact
  concept: package
with: []
tightens: null
---

Every **package**'s `package.json` is written for its consumers. While others install it from outside its **repository**, such as from a **registry**, each `exports` entry carries `types` first beside `default`, and each **dependency** they install with it takes a caret range. A **package** a bundler builds declares `sideEffects`. Only what its **code** imports goes in `devDependencies`, each pinned exactly, save a **package** of the **repository** itself, and a **tool** it runs only as a command is pinned outside the **manifest**.

## Why

A `types` after `default` is never reached, a narrow range makes a second copy, a missing `sideEffects` ships dead code, a tool on a range moves unseen, and a tool the package manager installs only to run it is a second pin beside the one the repository already keeps — package exports and semver.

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
  },
  "devDependencies": {
    "@biomejs/biome": "2.3.8",
    "fast-check": "^4.3.0"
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
  "sideEffects": false,
  "dependencies": {
    "decimal.js": "^10.4.3"
  },
  "devDependencies": {
    "fast-check": "4.3.0"
  }
}
```
