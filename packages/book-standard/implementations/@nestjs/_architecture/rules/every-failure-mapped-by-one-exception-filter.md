---
level: must
fact-type: code-registers-code
about: {role: registered, concept: interface-wide-unit}
with: []
tightens: null
---

One **exception filter** maps every **failure**. It is a filter whose `@Catch()` names no **class**, an **interface-wide unit** that the root's **module** registers globally as `APP_FILTER`. No **controller** or **method** binds a filter of its own with `@UseFilters`.

## Why

A filter that names no class receives every exception, the `NotFoundException` of an unknown route and the `BadRequestException` of a malformed body included, and one kept among the root's files maps failures where no case proves it; a filter bound to one controller answers its failures in a second shape, apart from the one filter every other failure reaches.

It builds on `one-error-handler-registered-by-the-root` and `operation-never-answers-its-own-failure`.

## Examples

```ts title="Avoid"
// src/presentation/bindings/errors.filter.ts
@Catch(AppError)
export class ErrorsFilter implements ExceptionFilter {
  catch(error: AppError, host: ArgumentsHost): void {
    host.switchToHttp().getResponse<FastifyReply>().status(422).send({ code: error.code });
  }
}
```

```ts title="Avoid"
@Controller('orders')
@UseFilters(OrderErrorsFilter)
export class OrdersController {
  constructor(@Inject(PLACE_ORDER) private readonly placeOrder: PlaceOrder) {}
}
```

```ts title="Prefer"
// src/presentation/bindings/errors.filter.ts
@Catch()
export class ErrorsFilter implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost): void {
    const answer = convertToErrorAnswer(error);

    host.switchToHttp().getResponse<FastifyReply>().status(answer.status).send(answer.body);
  }
}

// src/root/root.module.ts
@Module({ providers: [{ provide: APP_FILTER, useClass: ErrorsFilter }] })
export class RootModule {}
```
