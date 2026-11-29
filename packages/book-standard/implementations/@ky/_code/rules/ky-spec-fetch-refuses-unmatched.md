---
level: must
fact-type: occurrence-causes-occurrence
about: {role: cause, concept: request}
with: []
tightens: unmatched-request-fails-the-spec
---

A **spec** fakes ky through its `fetch` option, which refuses every **request** the **case** does not expect. The **function** it passes answers the **requests** the **case** expects and throws on any other, naming its method and URL; no **spec** replaces the global `fetch`.

## Why

A fake that answers any request lets a wrong call pass, and a replaced global `fetch` reaches every other call of the spec's process; the `fetch` option is the seam ky offers for a fake.

## Examples

```ts title="Avoid"
globalThis.fetch = async () => Response.json({ id: 'cart-1', lines: [] });

const cartApi = createCartApi(ky.create({ prefixUrl: 'https://carts.test' }));
```

```ts title="Prefer"
const fakeFetch = async (request: Request): Promise<Response> => {
  if (request.method === 'GET' && request.url === 'https://carts.test/carts/cart-1') {
    return Response.json({ id: 'cart-1', lines: [] });
  }
  throw new UnexpectedRequestError(request.method, request.url);
};

const cartApi = createCartApi(ky.create({ prefixUrl: 'https://carts.test', fetch: fakeFetch }));
```
