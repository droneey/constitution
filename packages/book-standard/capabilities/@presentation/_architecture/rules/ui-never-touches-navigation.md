---
level: must
fact-type: code-imports-dependency
about: {role: importer, concept: component}
with: []
tightens: layer-imports-dependencies-by-its-role
---

Only the root imports the navigation **library**: no **screen**, **widget** or **component** imports a navigation or route-parameter primitive.

## Why

A screen, widget or component that imports the navigation library is tied to it and cannot render without the router, and one that navigates by itself hides its behaviour from what composes it.

## Examples

```pseudo title="Avoid"
# presentation/screens/order-screen
import { currentParams, navigator } from "router"

component OrderScreen()
  let params = currentParams()
  let navigation = navigator()

  return OrderView({ orderId: params.orderId, onCancelled: function() navigation.open("/orders") })
```

```pseudo title="Prefer"
# presentation/screens/order-screen
component OrderScreen({ params, onCancelled })
  return OrderView({ orderId: params.orderId, onCancelled })

# root/routes
import { route } from "router"

route("/orders/:orderId", OrderAddress, function(params, navigation)
  return OrderScreen({ params, onCancelled: function() navigation.open("/orders") }))
```
