---
level: must
fact-type: value-held-in-runtime-entity
about:
  role: value
  concept: secret
with: []
tightens: null
---

Every **secret** a **reconciliation apply** generates itself is written, as it is generated, to a **secret** **store** the **config file** names.

## Why

A generated secret held only in memory is lost with the reconciliation run, so the next reconciliation apply generates another and locks out what the first one opened.

## Examples

```pseudo title="Avoid"
# sites/application/use-cases/commands/apply-plan/steps/grant-bucket-key
function grantBucketKey(bucket, { world }, context)
  let key = generateSecret()

  call world.grantKey(bucket.name, key, context)
```

```pseudo title="Prefer"
# sites/application/use-cases/commands/apply-plan/steps/grant-bucket-key
function grantBucketKey(bucket, { world, secretStore }, context)
  let key = generateSecret()
  call secretStore.write(bucket.keySecretName, key, context)

  call world.grantKey(bucket.name, key, context)
```
