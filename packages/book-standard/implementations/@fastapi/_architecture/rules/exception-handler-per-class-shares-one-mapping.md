---
level: must
fact-type: code-registers-code
about:
  role: registrar
  concept: composition-root
with:
- rest
tightens: one-error-handler-registered-by-the-root
---

The **composition root** registers one **error** **handler** per **class** on the app, all answering, over REST or otherwise, through one shared **mapping**. Together they are the one **error** **handler**, and the **classes** are the base **error** of the **program**'s **error** library, `RequestValidationError`, Starlette's `HTTPException` and `Exception`.

## Why

FastAPI answers each class by the handler registered for it, so a class left out is answered in the framework's own shape, and handlers that each map their failures their own way answer one failure in two shapes; a handler on FastAPI's `HTTPException` alone misses an unknown route or method, which Starlette's base class carries.

## Examples

```py title="Avoid"
# src/shop/root/errors.py
def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(ShopError, answer_shop_error)
    app.add_exception_handler(fastapi.HTTPException, answer_http_exception)
```

```py title="Prefer"
# src/shop/root/errors.py
def register_error_handlers(app: FastAPI) -> None:
    for error_class in (
        ShopError,
        RequestValidationError,
        starlette.exceptions.HTTPException,
        Exception,
    ):
        app.add_exception_handler(error_class, answer_failure)
```
