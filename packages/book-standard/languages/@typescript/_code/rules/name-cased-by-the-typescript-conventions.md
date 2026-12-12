---
level: should
fact-type: name-written-in-case
about:
  role: name
  concept: name
with: []
tightens: null
---

Each kind of TypeScript **name** takes one case.
**Types**, **TypeScript interfaces**, **classes**,
**enums** and **enum** **members** are PascalCase;
a module-level **constant** initialised by a **literal** written out, such as a primitive,
a regular expression, a template without expressions,
or an object or **array** **literal** declared `as const`, is SCREAMING_SNAKE_CASE;
a **type**'s **companion** takes the **type**'s **name**; **functions**, variables, instances,
object and **type** keys, and every other **value**, one computed from **constants** included,
are camelCase.
A type parameter's **name** opens with `T` followed by a capital, such as `TItem`.
A property that names a component a **framework** renders is PascalCase, such as `Popover.Panel`.
Exempt: a **name** a **contract** imposes, such as a field of another party's **format**,
and a **name** for what a **framework** renders,
which takes the case that **framework**'s **chapter** names.

## Why

Where two kinds share a case, a reader takes a type for a value or a computed value for a fixed one
until the declaration is read.

## Examples

```ts title="Avoid"
const maxAttempts = 5;
const orderNumberPattern = /^ORD-\d{8}$/;
const LAST_ATTEMPT = maxAttempts - 1;  // computed, yet cased as a literal
```

```ts title="Prefer"
const MAX_ATTEMPTS = 5;
const ORDER_NUMBER_PATTERN = /^ORD-\d{8}$/;
const lastAttempt = MAX_ATTEMPTS - 1;
```
