---
level: should
fact-type: occurrence-recorded-in-diagnostic
about: {role: occurrence, concept: occurrence}
with: []
tightens: null
---

Every **event** or **failure** a **work item** records is a **log record** in its **span**'s context, never a **span** **event**.

## Why

An event written as a span's event, which OpenTelemetry is deprecating, skips the levels and the handling every log record passes, while one written as a log record passes them and stays tied to its span by the trace and span ids it carries — OpenTelemetry.

## Examples

```pseudo title="Avoid"
# carts/presentation/bindings/commands/apply-coupon
await applyCoupon(input, context)

context.span.addEvent("coupon applied", { couponCode: input.couponCode })
```

```pseudo title="Prefer"
# carts/presentation/bindings/commands/apply-coupon
await applyCoupon(input, context)

logger.info("coupon applied", { couponCode: input.couponCode })
```
