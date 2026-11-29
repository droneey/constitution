---
level: must
fact-type: value-has-type
about: {role: value, concept: time}
with: []
tightens: null
---

Every date, **time** of day, **wall time**, **instant** and zoned **time** is a `Temporal` **value**, never a `Date`. Such **values** include `Temporal.PlainDate`, `PlainTime`, `PlainDateTime`, `Instant` and `ZonedDateTime`. Exempt: a `Date` an API demands, converted at that **call**.

## Why

`Date` mixes an instant with the machine's time zone and mutates in place, which is where date bugs come from; `Temporal` keeps each meaning in its own immutable type.

## Examples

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
