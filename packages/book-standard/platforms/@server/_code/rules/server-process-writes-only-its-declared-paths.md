---
level: must
fact-type: program-holds-capability
about: {role: program, concept: server}
with: []
tightens: process-runs-with-only-the-rights-its-job-needs
---

Every **server**'s **process** can write only to the **paths** it declares to its **host**, never to its own **code**. Such **paths** include a mounted volume and a temporary **folder**.

## Why

A flaw that lets an attacker run code in a process that can rewrite its own code keeps what the attacker leaves in it for every later start — least privilege.

## Examples

```yaml title="Avoid"
# deploy/orders.yaml
containers:
  - name: orders
    image: registry.shop.example/orders:2026.11.3
    securityContext:
      runAsNonRoot: true   # can still rewrite its own code
```

```yaml title="Prefer"
# deploy/orders.yaml
containers:
  - name: orders
    image: registry.shop.example/orders:2026.11.3
    securityContext:
      runAsNonRoot: true
      readOnlyRootFilesystem: true
    volumeMounts:
      - name: tmp
        mountPath: /tmp
volumes:
  - name: tmp
    emptyDir:
      medium: Memory
```
