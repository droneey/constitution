---
level: should
fact-type: code-logs-occurrence
about:
  role: logged
  concept: failure
with: []
tightens: null
---

Every **failure** is logged once, never again by each **unit** it passes.
The **unit** that handles it logs it or, where that **unit** logs nothing,
the one it reports the **failure** to does.

## Why

A failure logged by every unit it passes reads as several,
and whoever reads the log chases incidents that never happened.

## Examples

```pseudo title="Avoid"
# orders/infrastructure/database/order-repository.adapter
catch StoreUnavailable as failure
  logger.error("order store unavailable", getFailureFields(failure))  # logged here, and again by the filter

  throw new OrderStoreUnavailableError({ cause: failure })

# presentation/bindings/error-filter
catch error
  logger.error("request failed", getFailureFields(error))

  return errorAnswer(error)
```

```pseudo title="Prefer"
# orders/infrastructure/database/order-repository.adapter
catch StoreUnavailable as failure
  throw new OrderStoreUnavailableError({ cause: failure })

# presentation/bindings/error-filter
catch error
  logger.error("request failed", getFailureFields(error))

  return errorAnswer(error)
```
