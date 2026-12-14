---
level: must
fact-type: code-lies-in-artefact
about:
  role: code
  concept: code
with: []
tightens: null
---

All **code** that only builds or generates a **package** lives in the **source folder** of a
**package** of its own.
A **file** that a **tool** loads to configure such a build only hands
that **package** its **settings**, such as a **folder** named from the **file**'s own place,
and exports what the **tool** reads.

## Why

Build code kept beside a source, in a folder of its own,
sits where no rule or check of the code that ships reaches it,
so a defect in it reaches every build unseen.
Kept in the source of the package it builds, it ships to that package's consumers,
or needs exceptions from the rules on what ships, the dependencies it may import above all,
and each exception loosens them for the code that does ship.
Logic left in a tool's configuration file is such code again, beside the source.

## Examples

```pseudo title="Avoid"
# apps/site/bundler.config
import { readBook } from './scripts/read-book'

export default config({
  base: '/v' + parseManifest(readFile('../../book/manifest')).version,
  plugins: [servePages(readBook('../../book'))]
})
```

```pseudo title="Prefer"
# apps/site/bundler.config
import { sitePages } from 'site-build'

export default config({
  plugins: [sitePages({ repositoryRoot: folderOf(fileUrl, '../..') })]
})
```
