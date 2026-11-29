---
level: must
fact-type: parse-parses-value
about: {role: from, concept: screen-address}
with: []
tightens: null
---

Every **screen address** is parsed as untrusted input: its **path** and its parameters, in a URL or a deep **link**, reach the **screen** it opens only after a **schema** parses them.

## Why

Anyone can write a link and send it to the user, so a malformed address read unparsed crashes the screen or fills it with nonsense — parse, don't validate.

It builds on `outside-value-untyped-until-parsed`.

## Examples

```pseudo title="Avoid"
component OrdersScreen({ address })
  let page = toNumber(address.query.page)
  let status = address.query.status

  return OrderList(page: page, status: status)
```

```pseudo title="Prefer"
let OrdersAddress = schema({
  page: positiveInteger.withDefault(1),
  status: oneOf(Open, Shipped, Cancelled).optional()
})

component OrdersScreen({ address })
  let parsed = OrdersAddress.parse(address.query)
  let query = parsed.isValid ? parsed.value : OrdersAddress.defaults

  return OrderList(page: query.page, status: query.status)
```
