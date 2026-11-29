---
level: must
fact-type: process-receives-value
about: {role: process, concept: one-off-process}
with: []
tightens: null
---

Every **one-off process** runs from its **server**'s release, with the **settings** that release's **instances** are handed, a **credential** apart, which the **one-off process** holds for its own **work**.

## Why

A one-off process run from a checkout, an older release or another configuration works against a schema and a store the running release does not expect, so it writes what the instances misread or reaches another environment's store, while the credential is the job's own, since its rights differ from the instances'.

## Examples

```yaml title="Avoid"
# deploy/backfill-invoice-totals.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: backfill-invoice-totals
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: backfill
          image: registry.shop.example/orders:latest   # not the release the instances run
          command: ["node", "dist/entrypoints/backfill-invoice-totals/main.js"]
```

```yaml title="Prefer"
# deploy/backfill-invoice-totals.yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: backfill-invoice-totals
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: backfill
          image: registry.shop.example/orders:2026.11.3
          command: ["node", "dist/entrypoints/backfill-invoice-totals/main.js"]
          envFrom:
            - configMapRef:
                name: orders-2026.11.3
          volumeMounts:
            - name: backfill-credentials
              mountPath: /run/secrets
              readOnly: true
      volumes:
        - name: backfill-credentials
          secret:
            secretName: orders-backfill-credentials
```
