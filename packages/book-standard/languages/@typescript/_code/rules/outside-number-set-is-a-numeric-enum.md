---
level: should
fact-type: set-has-member
about:
  role: set
  concept: set
with: []
tightens: null
---

In a **typed file**, every **set** of numbers another party defines is a numeric `enum` whose **members** key its **total table**. Such **sets** include **exit** statuses and HTTP statuses.

## Why

A bare number does not say which of its party's meanings it carries, and a table keyed by the `enum` is one the compiler proves total.

## Examples

```ts title="Avoid"
export const checkIsRetryable = (status: number): boolean => status === 429 || status === 503;
```

```ts title="Prefer"
export enum HttpStatus {
  Ok = 200,
  BadRequest = 400,
  TooManyRequests = 429,
  ServiceUnavailable = 503,
}

const RETRYABLE = {
  [HttpStatus.Ok]: false,
  [HttpStatus.BadRequest]: false,
  [HttpStatus.TooManyRequests]: true,
  [HttpStatus.ServiceUnavailable]: true,
} as const satisfies Record<HttpStatus, boolean>;

export const checkIsRetryable = (status: HttpStatus): boolean => RETRYABLE[status];
```
