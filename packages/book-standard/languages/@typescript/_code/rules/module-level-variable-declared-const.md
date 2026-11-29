---
level: must
fact-type: artefact-carries-mark
about: {role: artefact, concept: declaration}
with: []
tightens: null
---

Every module-level **declaration** of a variable is `const`, never `let` or `var`. Exempt: the **declaration** of a **diagnostic handle**, configured once at start, and that of a **spec**'s setup that its hooks make anew for each **case**.

## Why

A module loads once per process, so a `let` at its level that any code reassigns changes the value for every caller, and carries it over from one spec into the next.

It builds on `state-never-global-and-mutable`.

## Examples

```ts title="Avoid"
let rates: ReadonlyMap<Currency, Rate> = new Map();

export const refreshRates = async (ratesApi: RatesApi, context: Context): Promise<void> => {
  rates = await ratesApi.fetchAll(context);
};

export const getRate = (currency: Currency): Rate | undefined => rates.get(currency);
```

```ts title="Prefer"
export const createRatesCache = (ratesApi: RatesApi): RatesCache => {
  let rates: ReadonlyMap<Currency, Rate> = new Map();

  return {
    refresh: async (context) => {
      rates = await ratesApi.fetchAll(context);
    },
    getRate: (currency) => rates.get(currency),
  };
};
```
