---
level: should
fact-type: value-held-in-runtime-entity
about: {role: holder, concept: telemetry-signal}
with: [observability]
tightens: telemetry-carries-the-service-identity
---

Every **telemetry signal** of a **server** carries, beside its service's identity, the identity of the **instance** that sent it.

## Why

A fault of one instance, of its memory, its node or its release, is found only when that instance's telemetry signals can be told apart from its siblings'.

## Examples

```yaml title="Avoid"
# deploy/orders.yaml
env:
  - name: OTEL_SERVICE_NAME
    value: orders   # every instance's signals look alike
```

```yaml title="Prefer"
# deploy/orders.yaml
env:
  - name: OTEL_SERVICE_NAME
    value: orders
  - name: POD_UID
    valueFrom:
      fieldRef:
        fieldPath: metadata.uid
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: service.instance.id=$(POD_UID)
```
