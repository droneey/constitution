---
level: must
fact-type: code-receives-dependency
about: {role: code, concept: nest-controller}
with: []
tightens: unit-handed-its-dependencies
---

Every provider, **controller** and **guard** takes its dependencies through its constructor. None builds a dependency, reaches a global or asks the injector for one, by `ModuleRef`'s `get` or `resolve` or by `DiscoveryService`'s scan of the providers.

## Why

A dependency the constructor names is one the injector replaces in a spec, while one built, taken from a global or asked for at run time appears in no constructor and no module, so it is fixed for good and neither a reader nor a spec sees it until it fails.

## Examples

```ts title="Avoid"
@Controller('orders')
export class OrdersController {
  constructor(private readonly moduleRef: ModuleRef) {}

  @Post()
  async place(@Body() body: PlaceOrderBody): Promise<void> {
    const placeOrder = this.moduleRef.get<PlaceOrder>(PLACE_ORDER);

    await placeOrder(parsePlaceOrderInput(body));
  }
}
```

```ts title="Prefer"
@Controller('orders')
export class OrdersController {
  constructor(@Inject(PLACE_ORDER) private readonly placeOrder: PlaceOrder) {}

  @Post()
  async place(@Body() body: PlaceOrderBody): Promise<void> {
    await this.placeOrder(parsePlaceOrderInput(body));
  }
}
```
