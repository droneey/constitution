---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: screen-address
with: []
tightens: null
---

Every **screen address** that fails its **parse**, whole or in part, opens its **screen** with the **screen**'s defaults in place of what failed, or a fallback **screen**. It never crashes the **screen**.

## Why

Anyone can write a link and send it to the user, so an address whose failed parse crashes the screen is a way to break it that anyone can send.

## Examples

```pseudo title="Avoid"
component OrdersScreen({ address })
  let query = OrdersAddress.parseOrThrow(address.query)  # a broken link crashes the screen

  return OrderList(page: query.page, status: query.status)
```

```pseudo title="Prefer"
component OrdersScreen({ address })
  let query = {
    page: parsePage(address.query.page) ?? OrdersAddress.defaults.page,
    status: parseStatus(address.query.status) ?? OrdersAddress.defaults.status
  }

  return OrderList(page: query.page, status: query.status)
```
