---
level: should
fact-type: artefact-imports-artefact
about: {role: importer, concept: integration}
with: []
tightens: null
---

Every **integration** imports only the root's **surface** and the **surfaces** of the **package**'s **folder modules**, never the **package**'s **main published entry** or another **integration**.

## Why

An integration that imports another ties the frameworks they plug into to each other, and one that imports the package's main published entry loads what the package offers its consumers instead of the program it integrates.

## Examples

```pseudo title="Avoid"
# integrations/cms-plugin/main
import { createProgram } from "../../<surface>"
import { registerSearch } from "../search-plugin/main"
```

```pseudo title="Prefer"
# integrations/cms-plugin/main
import { createProgram } from "../../root"
import { renderProductCard } from "../../features/catalogue"
```
