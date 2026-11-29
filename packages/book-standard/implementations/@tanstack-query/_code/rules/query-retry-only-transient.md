---
level: must
fact-type: code-retries-occurrence
about: {role: retried, concept: failure}
with: []
tightens: failure-retried-only-when-transient
---

Every **query**, and every mutation that is idempotent, retries only **transient failures**, within a limit. No other mutation retries. The **query client**'s `retry` is a **predicate** on the **error**'s transience with a limit, or `false` where the transport retries, never the default three **retries** on every **error**.

## Why

A retry of a failure that will not change delays the error the user needs to see, and a retry of a write that is not idempotent repeats its effect.

## Examples

```ts title="Avoid"
export const createQueryClient = (): QueryClient => new QueryClient();
```

```ts title="Prefer"
const maxRetries = 3;

export const createQueryClient = (): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => failureCount < maxRetries && checkIsTransient(error),
        retryDelay: computeJitteredBackoff,
      },
      mutations: { retry: false },
    },
  });
```
