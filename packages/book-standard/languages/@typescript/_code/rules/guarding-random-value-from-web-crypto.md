---
level: must
fact-type: value-built-by-code
about: {role: value, concept: token}
with: []
tightens: guarding-token-from-a-cryptographic-random-source
---

Every **token**, nonce or **identifier** that guards **access** comes from Web Crypto's `crypto.getRandomValues` or `crypto.randomUUID`, never from `Math.random`.

## Why

`Math.random` can be predicted from a few of its outputs, so a value drawn from it is guessed by whoever saw others; Web Crypto is a cryptographic source in every runtime.

## Examples

```ts title="Avoid"
export const createResetToken = (): string => Math.random().toString(36).slice(2);
```

```ts title="Prefer"
export const createResetToken = (): string => crypto.randomUUID();
```
