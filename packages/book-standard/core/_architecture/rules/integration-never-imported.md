---
level: must
fact-type: artefact-imports-artefact
about: {role: imported, concept: integration}
with: []
tightens: null
---

No other **code** of the **package** imports an **integration**.

## Why

An integration imported by the rest of the package loads the framework it plugs into for every consumer.

## Examples

```pseudo title="Avoid"
# features/catalogue/presentation/product-card
import { cmsSettings } from "../../../integrations/cms/main"

function ProductCard({ product })
  return renderCard(product, cmsSettings.theme)
```

```pseudo title="Prefer"
# features/catalogue/presentation/product-card
function ProductCard({ product, theme })
  return renderCard(product, theme)
```
