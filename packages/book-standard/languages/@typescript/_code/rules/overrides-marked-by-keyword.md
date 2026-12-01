---
level: must
fact-type: artefact-carries-mark
about:
  role: artefact
  concept: method
with: []
tightens: null
---

Every **typed file** uses the current language forms. An overriding **method** carries `override`, and a **decorator** takes the TC39 form. Retired **code** carries a JSDoc `@deprecated`. Every date and **time** is a `Temporal` **value**, never a `Date`. A **promise** returned inside `try` or a `using` scope is written `return await`. Exempt: the legacy decorator form where a **framework**'s **chapter** requires it, and a `Date` an API demands, converted at that **call**.

## Why

Each legacy form fails silently: an override of a renamed method, a decorator run at another time, a deprecation nobody sees, a `Date` mixing zone and instant, and a rejection that escapes its `catch` — TC39 decorators and Temporal.

## Examples

```ts title="Avoid"
// src/libs/csv/line-ending-normaliser.ts
export class LineEndingNormaliser extends Transform {
  _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.push(chunk.toString('utf8').replaceAll('\r\n', '\n'));
    callback();
  }
}
```

```ts title="Prefer"
// src/libs/csv/line-ending-normaliser.ts
export class LineEndingNormaliser extends Transform {
  override _transform(chunk: Buffer, _encoding: BufferEncoding, callback: TransformCallback): void {
    this.push(chunk.toString('utf8').replaceAll('\r\n', '\n'));
    callback();
  }
}
```

```ts title="Avoid"
export const Invoice = {
  computeDueOn: (invoice: Invoice): Date => {
    const due = new Date(invoice.issuedOn);
    due.setDate(due.getDate() + PAYMENT_TERM_DAYS);
    return due;
  },
};
```

```ts title="Prefer"
export const Invoice = {
  computeDueOn: (invoice: Invoice): Temporal.PlainDate => invoice.issuedOn.add({ days: PAYMENT_TERM_DAYS }),
};
```
