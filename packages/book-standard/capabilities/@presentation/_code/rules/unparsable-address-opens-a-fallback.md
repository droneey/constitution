---
level: must
fact-type: code-uses-value
about:
  role: value
  concept: screen-address
with: []
tightens: null
---

Every **screen address** that fails its **parse** opens its **screen** with the **screen**'s defaults, or a fallback **screen**. It never crashes the **screen**, and never fills it from the parts of the **address** that did parse.

## Why

Anyone can write a link and send it to the user, so an address whose failed parse crashes the screen is a way to break it that anyone can send.

## Examples

```pseudo title="Avoid"
component OrdersScreen({ address })
  let query = {
    page: parsePage(address.query.page) ?? 1,
    status: parseStatus(address.query.status)  # keeps what parsed of a broken address
  }

  return OrderList(page: query.page, status: query.status)
```

```pseudo title="Prefer"
component OrdersScreen({ address })
  let parsed = OrdersAddress.parse(address.query)
  let query = parsed.isValid ? parsed.value : OrdersAddress.defaults

  return OrderList(page: query.page, status: query.status)
```
