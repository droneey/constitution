---
level: must
fact-type: code-compares-value
about: {role: value, concept: secret}
with: []
tightens: secret-compared-in-constant-time
---

Every **secret** is compared by `timingSafeEqual`. A **token**, a signature or a key is compared with `timingSafeEqual` from `node:crypto`, or the runtime's equivalent, over the HMACs or digests of both sides, never with `===`.

## Why

`===` stops at the first byte that differs, and the time it takes tells an attacker how much of a guess was right.

## Examples

```ts title="Avoid"
export const checkIsSignedByProvider = (body: Buffer, signature: string, secret: string): boolean =>
  createHmac('sha256', secret).update(body).digest('hex') === signature;
```

```ts title="Prefer"
const computeDigest = (value: Buffer): Buffer => createHash('sha256').update(value).digest();

export const checkIsSignedByProvider = (body: Buffer, signature: string, secret: string): boolean => {
  const expected = createHmac('sha256', secret).update(body).digest();
  return timingSafeEqual(computeDigest(expected), computeDigest(Buffer.from(signature, 'hex')));
};
```
