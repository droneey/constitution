---
level: must
fact-type: value-built-by-code
about:
  role: builder
  concept: composition-root
with: []
tightens: composition-root-assembles-the-program
---

Only the **composition root** assembles the FastAPI app. It builds the app from its `lifespan`, middleware and **error** **handlers**, each taken from the **unit** that owns it, and builds the dependencies its **handlers** take through `Depends`. Every client, pool and connection the app keeps open is opened and closed by that `lifespan`, never as a **module** loads.

## Why

An app assembled in several places hides its concrete choices among them, so a spec cannot build the same app with fakes.

## Examples

```py title="Avoid"
# src/shop/features/orders/presentation/routes.py
app = FastAPI(lifespan=orders_lifespan)
app.add_middleware(CorrelationIdMiddleware)
```

```py title="Prefer"
# src/shop/root/app.py
def build_app(config: Config) -> FastAPI:
    app = FastAPI(lifespan=build_lifespan(config))
    app.add_middleware(CorrelationIdMiddleware)
    register_error_handlers(app)
    app.include_router(build_orders_router(OrdersContext(config=config)))
    return app
```
