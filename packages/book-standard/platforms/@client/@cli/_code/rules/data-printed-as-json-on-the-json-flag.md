---
level: should
fact-type: run-reports-knowledge
about:
  role: run
  concept: run
with: []
tightens: null
---

Every **run** that reports data prints it as machine-readable data when given `--json`.

## Why

Without it another program parses text written for people, which breaks at the first rewording.

## Examples

```pseudo title="Avoid"
for order in orders
  print(order.number + "  " + order.status + "  " + formatMoney(order.total))
# a script parses these columns
```

```pseudo title="Prefer"
if options.json then
  print(serialize(orders.map(convertToOrderRecord)))
  return ExitCode.Success

for order in orders
  print(order.number + "  " + order.status + "  " + formatMoney(order.total))
```
