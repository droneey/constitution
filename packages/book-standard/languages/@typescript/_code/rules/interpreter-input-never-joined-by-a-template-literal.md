---
level: must
fact-type: call-carries-value
about: {role: value, concept: outside-input}
with: []
tightens: outside-input-reaches-interpreters-as-parameters
---

No **outside input** reaches a query, markup or a log line through a template **literal** or `+`. It travels as the **interpreter**'s parameter, such as a query's bound **value** or a structured log line's field, or in a tagged template whose tag the **interpreter**'s **library** provides and which binds or escapes each **value**.

## Why

A template literal joins the input into the text before the interpreter sees it, so the input becomes code, while a tag receives the strings and the values apart.

## Examples

```ts title="Avoid"
const result = await pool.query(
  `select id, status from orders where customer_id = '${customerId}'`,
);
```

```ts title="Prefer"
const result = await pool.query({
  text: 'select id, status from orders where customer_id = $1',
  values: [customerId],
});
```
