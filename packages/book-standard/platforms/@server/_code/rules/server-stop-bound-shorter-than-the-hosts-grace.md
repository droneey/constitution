---
level: must
fact-type: artefact-has-measure
about: {role: artefact, concept: server}
with: []
tightens: program-stop-bounded
---

Every **server**'s stop ends within a bound shorter than the time its **host** waits before it kills the **process**. The bound includes its **pause for routing**.

## Why

Past the host's grace the process is killed mid-work, and the clean stop it started never ends.

## Examples

```yaml title="Avoid"
# deploy/orders.yaml
spec:
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: orders
          env:
            - name: PAUSE_FOR_ROUTING_SECONDS
              value: "10"
            - name: STOP_BOUND_SECONDS
              value: "40"   # the kill comes at 30
```

```yaml title="Prefer"
# deploy/orders.yaml
spec:
  template:
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: orders
          env:
            - name: PAUSE_FOR_ROUTING_SECONDS
              value: "10"
            - name: STOP_BOUND_SECONDS
              value: "45"
```
