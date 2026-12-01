---
level: must
fact-type: parse-parses-value
about:
  role: from
  concept: message
with: []
tightens: null
---

Every **message consumer** parses each **message** by the **schema** that the **message**'s own **message type** and version declare. Every **message** another **program** sends or reads, one it only consumes included, is declared in a **contract** a machine reads, with its **message channel**, its **message type** and the **schema** of each of its versions.

## Why

A message is outside input written by another release of another program, so one parsed by the schema of another version reads its fields wrong and fails halfway through its work — parse, don't validate.

## Examples

```pseudo title="Avoid"
function onOrderPaid(message, context)
  let event = orderPaidV2Schema.parse(message.data)
  ...
```

```pseudo title="Prefer"
let orderPaidSchemas = {
  "com.shop.orders.order-paid.v1": orderPaidV1Schema,
  "com.shop.orders.order-paid.v2": orderPaidV2Schema,
}

function onOrderPaid(message, context)
  let schema = orderPaidSchemas[message.type]

  if schema is <absent> then
    throw new UnknownMessageTypeError(message.type)

  let event = schema.parse(message.data)
  ...
```
