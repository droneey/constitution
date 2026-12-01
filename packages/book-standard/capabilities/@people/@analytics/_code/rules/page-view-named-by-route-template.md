---
level: must
fact-type: value-holds-value
about:
  role: whole
  concept: page-view
with:
- presentation
tightens: null
---

Every **page view** names its **screen** by its route template, never by its **screen address** with its **identifiers** or query **values**. It names it so even where the tracker would read the **screen address** by itself.

## Why

A page view named by its full screen address splits one screen into a row per identifier, and sends every identifier in the screen address to the analytics service.

## Examples

```pseudo title="Avoid"
# presentation/navigation/page-views
function onNavigated(location, analytics)
  call analytics.send(pageViewed({ screen: location.address }))
# "/orders/8812?tab=lines"
```

```pseudo title="Prefer"
# presentation/navigation/page-views
function onNavigated(location, analytics)
  call analytics.send(pageViewed({ screen: location.route.template }))
```
