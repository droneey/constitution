---
level: must
fact-type: code-registers-code
about:
  role: registered
  concept: interface-wide-unit
with: []
tightens: null
---

Every global **guard** is an **interface-wide unit** of the **presentation**,
which the root's **module** registers as `APP_GUARD`.

## Why

A guard bound route by route leaves the route someone forgot open to every caller,
and a global guard kept among the root's files decides who passes where no case proves it.

## Examples

```ts title="Avoid"
@Controller('orders')
@UseGuards(SessionGuard)
export class OrdersController {
  constructor(@Inject(PLACE_ORDER) private readonly placeOrder: PlaceOrder) {}
}
```

```ts title="Prefer"
// src/root/root.module.ts
import { SessionGuard } from '../presentation';

@Module({
  imports: [OrdersModule.register({ imports: [OrdersAdaptersModule] })],
  providers: [{ provide: APP_GUARD, useClass: SessionGuard }],
})
export class RootModule {}
```
