---
level: must
fact-type: code-delivers-event
about: {role: event, concept: analytics-event}
with: []
tightens: null
---

Every **analytics event** of the **interface** that no **operation** serves, such as a **page view** or a panel opened, is sent by a **binding unit**, or by a **unit** of the **program's presentation** through the **analytics port** from the navigation or the interaction its **framework** reports.

## Why

A unit of a feature's domain, application or infrastructure that sends such an event must know the product's whole vocabulary of events, a concern of the product rather than of any feature; the navigation and the interactions the framework reports are where the program's presentation already learns of them, and the analytics port is what keeps every sink replaceable behind it.

## Examples

```pseudo title="Avoid"
# orders/presentation/screens/order-screen
function OrderScreen(order)
  call webAnalyticsSdk.capture("page_viewed", { screen: "/orders/:orderId" })  # past the analytics port

  return render(order)
```

```pseudo title="Prefer"
# presentation/navigation/page-views
function onNavigated(location, analytics)
  call analytics.send(pageViewed({ screen: location.route.template }))
```
