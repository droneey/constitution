---
level: must
fact-type: code-imports-dependency
about:
  role: importer
  concept: production-code
with: []
tightens: null
---

All **production code** imports only the **dependencies** it runs on,
never one whose one job is building, testing or linting the **program**.
Exempt: an **import** through a **published entry**
that holds only **declarations** of exports the **program**'s build supplies in memory under the
**name** the **import** uses, and **imports** or re-exports of the **types** those exports have,
with no logic, no **implementation** and no **type** for using a build, test or lint **dependency**,
where the exports carry no **code** of such a **dependency**.

## Why

A tool imported by the program ships with it,
and its next release changes the program without anyone choosing it;
importing only its types still ties the program's code to the tool's API,
so replacing or upgrading the tool breaks the program's build.
A declaration-only entry for exports the build supplies in memory ships nothing of the tool
and binds the program only to what the build hands it, not to the tool's own API.

## Examples

```pseudo title="Avoid"
# infrastructure/system/order-id-source.adapter
import { fakeData } from "fake-data-generator"

function createOrderIdSource()
  return { next: function() return fakeData.uuid() }
```

```pseudo title="Prefer"
# infrastructure/system/order-id-source.adapter
import { randomUuid } from "std/random"

function createOrderIdSource()
  return { next: function() return randomUuid() }
```

```pseudo title="Avoid"
# root/server-content
import { readPages } from "docs-builder/bundler-plugin"

pages = readPages("book/")
```

```pseudo title="Prefer"
# root/server-content
import { pages } from "docs-builder/modules/pages"   # declarations only; the build supplies pages
```
