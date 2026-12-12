---
level: must
fact-type: value-has-type
about:
  role: value
  concept: invariant-value
with: []
tightens: null
---

In a **typed file**, every **invariant value** is plain data, never a **class** instance.
It is a primitive or a plain object with `readonly` fields.

## Why

A class instance loses its methods when it crosses a boundary that carries plain data,
and a field that is not `readonly` lets any holder break the invariant after its check.

## Examples

```ts title="Avoid"
export class DateRange {
  constructor(
    readonly start: Temporal.PlainDate,
    readonly end: Temporal.PlainDate,
  ) {
    if (Temporal.PlainDate.compare(start, end) > 0) {
      throw new InvertedDateRangeError(start, end);
    }
  }
}
```

```ts title="Prefer"
export type DateRangeInput = {
  readonly start: Temporal.PlainDate;
  readonly end: Temporal.PlainDate;
};

export type DateRange = DateRangeInput & { readonly [brand]: 'DateRange' };

const checkIsDateRange = (range: DateRangeInput): range is DateRange =>
  Temporal.PlainDate.compare(range.start, range.end) <= 0;

export const DateRange = {
  /** @throws {InvertedDateRangeError} when the range ends before it starts */
  create: (input: DateRangeInput): DateRange => {
    const range = { start: input.start, end: input.end };
    if (!checkIsDateRange(range)) {
      throw new InvertedDateRangeError(input.start, input.end);
    }
    return range;
  },
};
```
