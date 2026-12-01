---
level: must
fact-type: failure-carried-by-value
about:
  role: failure
  concept: failure
with: []
tightens: null
---

Only fastmcp's `ValidationError` is answered as a refused **argument**. fastmcp raises it for an **MCP tool**'s **arguments**, and the **answer** is built from the entries of the `pydantic.ValidationError` it holds as its cause, read by `errors(include_input=False, include_context=False)`, each by its `loc` and `type` alone, never from its **text** or an entry's `msg`; a `pydantic.ValidationError` the **MCP tool**'s own **code** raises, on parsing a vendor's **answer** for one, is masked like any other **failure**.

## Why

Fastmcp passes the tool's own `pydantic.ValidationError` on unchanged, so answering it as a refused argument asks the language model to correct an argument it never got wrong, while the failure was the program's parse of an answer; the exception's text and each entry's `msg` can repeat a refused value, which may be a secret the model passed on.

## Examples

```py title="Avoid"
async def on_call_tool(self, context: MiddlewareContext, call_next: CallNext) -> ToolResult:
    try:
        return await call_next(context)
    except pydantic.ValidationError as error:
        return refused_argument(str(error))
```

```py title="Prefer"
async def on_call_tool(self, context: MiddlewareContext, call_next: CallNext) -> ToolResult:
    try:
        return await call_next(context)
    except fastmcp.exceptions.ValidationError as error:
        cause = error.__cause__
        if not isinstance(cause, pydantic.ValidationError):
            raise
        return refused_argument(
            tuple(ErrorDetail(path=entry["loc"], code=entry["type"]) for entry in cause.errors(include_input=False, include_context=False))
        )
```
