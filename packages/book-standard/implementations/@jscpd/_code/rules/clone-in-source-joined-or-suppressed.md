---
level: should
fact-type: artefact-copies-artefact
about:
  role: copy
  concept: look-alike-copy
with: []
tightens: copies-joined-when-they-change-together
---

Every duplicate jscpd reports in a **unit**'s **code** is joined,
or suppressed with its **reason**. jscpd reports a duplicate of five lines
and fifty tokens from its second **jscpd copy**,
in `${parameter.source-folder}/` or `${parameter.build-code-folder}/`,
leaving out its **test code** and its **generated files**.
A duplicate the **rule** it tightens would join is joined into one home
that each of its places reads; any other is suppressed on the **jscpd copy** written later,
its **reason** saying that its **jscpd copies** only look alike.

## Why

Jscpd reports from the second copy and cannot tell a fact copied from a shape repeated,
so a duplicate joined as soon as it is reported guesses an axis two copies cannot show,
and one left undecided is either a fact that drifts between its copies
or a finding everyone learns to skip;
a suppression with its reason shows the next reader the decision — the rule of three, and DRY.

## Examples

```ts title="Avoid"
// src/features/invoices/domain/invoice/value-objects/invoice-total.value-object.ts
export const computeInvoiceTotal = (lines: readonly InvoiceLine[]): Cents =>
  lines.reduce((total, line) => total + roundToCent(line.net * (1 + getTaxRate(line.country))), 0);

// src/features/refunds/domain/refund/value-objects/refund-total.value-object.ts
export const computeRefundTotal = (lines: readonly RefundLine[]): Cents =>
  lines.reduce((total, line) => total + roundToCent(line.net * (1 + getTaxRate(line.country))), 0);
```

```ts title="Prefer"
// src/kernel/money/compute-gross-total.ts
export const computeGrossTotal = (lines: readonly TaxedLine[]): Cents =>
  lines.reduce((total, line) => total + roundToCent(line.net * (1 + getTaxRate(line.country))), 0);

// src/features/invoices/domain/invoice/value-objects/invoice-total.value-object.ts
export const computeInvoiceTotal = (lines: readonly InvoiceLine[]): Cents => computeGrossTotal(lines);

// src/features/refunds/domain/refund/value-objects/refund-total.value-object.ts
export const computeRefundTotal = (lines: readonly RefundLine[]): Cents => computeGrossTotal(lines);
```
