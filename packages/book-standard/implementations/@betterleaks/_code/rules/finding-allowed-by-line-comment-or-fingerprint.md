---
level: must
fact-type: suppression-silences-finding
about: {role: suppression, concept: suppression}
with: []
tightens: suppression-silences-one-finding
---

Every false positive is allowed by a **suppression**: a `betterleaks:allow` **comment** on its line or its fingerprint in `.betterleaksignore`. It is never allowed by disabling a **lint rule**.

## Why

`betterleaks:allow` names no rule, so its line bounds it, and a fingerprint names one finding, while a disabled rule stops finding the real secrets too.

## Examples

```toml title="Avoid"
# .betterleaks.toml
[extend]
useDefault = true
# Why: the payment specs hold the provider's test key
disabledRules = ["generic-api-key"]
```

```ts title="Prefer"
// src/features/payments/infrastructure/card-gateway/__tests__/payment-gateway.adapter.integration.test.ts
// Why: the provider's published test key, which charges nothing
const testKey = 'pk_test_51HxFakeKeyForSpecsOnly'; // betterleaks:allow
```
