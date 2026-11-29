---
level: must
fact-type: code-reaches-outside-system
about: {role: code, concept: unit-spec}
with: []
tightens: null
---

Every **unit spec** refuses every use of the **network**, such as a connection, a datagram or a name lookup.

## Why

A unit spec that reaches a server by mistake passes while the server answers and fails at random later, far from the mistake.

## Examples

```pseudo title="Avoid"
test "should count the placed order"
  # Arrange
  let metrics = createStatsdClient({ host: "metrics.internal" })
  # ...
```

```pseudo title="Prefer"
test "should count the placed order"
  # Arrange
  let metrics = new MetricsFake()
  # ...
```
