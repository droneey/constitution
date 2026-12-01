---
level: should
fact-type: code-delivers-event
about:
  role: sender
  concept: event-port-adapter
with: []
tightens: null
---

Within the **program**, the **event port's adapter** **module** hands each **event**, as it is, to the **dispatcher**. It maps to its **integration event** only an **event** that leaves the **program**.

## Why

An event sent within the program through a transport other programs read, or mapped as though it left, ties every reaction to that transport's shape and delay, and turns the domain model's own events into a contract no other program asked for.

## Examples

```pseudo title="Avoid"
# infrastructure/events/event-port.adapter
function handOn(event, context)
  call broker.publish("orders", convertToOrderMessage(event), context)

# root/reactions
broker.subscribe("orders", function(message) reserveStock(parseOrderMessage(message)))
```

```pseudo title="Prefer"
# infrastructure/events/event-port.adapter
function handOn(event, context)
  call dispatcher.dispatch(event, context)

  if event.kind in EVENTS_THAT_LEAVE then
    call broker.publish("orders", convertToOrderMessage(event), context)
```
