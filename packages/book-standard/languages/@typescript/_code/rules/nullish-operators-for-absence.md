---
level: must
fact-type: value-written-in-format
about: {role: value, concept: absence}
with: []
tightens: absence-spelled-by-one-value
---

Wherever a default replaces **absence**, it is given by `??`, and a chain through **absence** is written `?.`. No `!` or `||` tests or replaces **absence** in a **value** that, when present, is no **boolean**.

## Why

A negation and a logical or also treat `0` and the empty string as absent, a bug waiting for its input.

## Examples

```ts title="Avoid"
export const resolveRetryPolicy = (options: RetryPolicyOptions): RetryPolicy => ({
  attempts: options.attempts || DEFAULT_ATTEMPTS,  // attempts: 0 turns into the default
  backoff: options.backoff ?? defaultBackoff,
});
```

```ts title="Prefer"
export const resolveRetryPolicy = (options: RetryPolicyOptions): RetryPolicy => ({
  attempts: options.attempts ?? DEFAULT_ATTEMPTS,
  backoff: options.backoff ?? defaultBackoff,
});
```
