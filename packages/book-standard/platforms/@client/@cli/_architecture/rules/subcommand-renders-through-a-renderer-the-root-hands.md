---
level: must
fact-type: code-receives-dependency
about:
  role: code
  concept: binding-unit
with:
- presentation
tightens: null
---

Every **subcommand**'s **binding unit** renders its **screen** only through a **renderer** the
**composition root** hands it, and never imports the terminal's **renderer**, which that
**renderer** loads.

## Why

A binding unit that imports the terminal's renderer makes the choice between the terminal
and the plain path itself, where the renderer the root builds and hands it should,
so no pipe or spec can take the plain path without the terminal.

## Examples

```ts title="Avoid"
// src/features/orders/presentation/bindings/queries/show-order.ts
import { render } from "ink";

export const createShowOrderCommand = ({
  showOrder,
  orderScreen,
  context,
}: ShowOrderCommandDependencies): Command =>
  new Command("show").argument("<number>").action(async (number: string) => {
    render(orderScreen(await showOrder({ number }, context)));
  });
```

```ts title="Prefer"
// src/features/orders/presentation/bindings/queries/show-order.ts
export const createShowOrderCommand = ({
  showOrder,
  renderer,
  context,
}: ShowOrderCommandDependencies): Command =>
  new Command("show").argument("<number>").action(async (number: string) => {
    await renderer.renderOrder(await showOrder({ number }, context));
  });
```
