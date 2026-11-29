---
level: must
fact-type: value-has-type
about: {role: value, concept: message}
with: []
tightens: null
---

Every **message** another **program** sends or reads is declared in a **contract** a machine reads, a **message** the **program** only consumes included. The **contract**, a **document** such as AsyncAPI, declares its **message channel**, its **message type** and the **schema** of each of its versions.

## Why

Publishers and message consumers deploy apart, so a message whose message channel or version no contract names, or one the program consumes undeclared, breaks a message consumer in production instead of a spec before the merge — a published language.

## Examples

```text title="Avoid"
asyncapi: 3.0.0
channels:
  shipmentDispatched:
    address: shipping.shipment-dispatched
    messages:
      shipmentDispatchedV1: { payload: { $ref: "./shipment-dispatched.v1.json" } }
operations:
  sendShipmentDispatched: { action: send, channel: { $ref: "#/channels/shipmentDispatched" } }
```

```text title="Prefer"
asyncapi: 3.0.0
channels:
  shipmentDispatched:
    address: shipping.shipment-dispatched
    messages:
      shipmentDispatchedV1: { payload: { $ref: "./shipment-dispatched.v1.json" } }
  orderPaid:
    address: orders.order-paid
    messages:
      orderPaidV1: { payload: { $ref: "./order-paid.v1.json" } }
operations:
  sendShipmentDispatched: { action: send, channel: { $ref: "#/channels/shipmentDispatched" } }
  receiveOrderPaid: { action: receive, channel: { $ref: "#/channels/orderPaid" } }
```
