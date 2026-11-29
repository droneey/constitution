---
level: must
fact-type: value-held-in-runtime-entity
about: {role: value, concept: bearer-token}
with: [server, accounts]
tightens: credential-never-readable-by-script
---

Where its API takes **bearer tokens**, every **rendering server** keeps those **tokens** on the **server**, behind its **user**'s **session**. It exchanges its **user**'s **sign-in** for the **tokens** and forwards each **call** of the **tab** to the API with the **token** in place of the **session**'s own **credential**.

## Why

A token that reaches the tab is read by any script injected into the page, and opens the API to whoever runs that script — the backend-for-frontend pattern.

## Examples

```ts title="Avoid"
// web/src/presentation/bindings/commands/sign-in-callback.ts
export const completeSignIn = (identity: IdentityProvider): Handler => async (c) => {
  const tokens = await identity.exchangeCode(c.req.query("code"));

  return c.json({ accessToken: tokens.accessToken });   // any script in the page reads it
};
```

```ts title="Prefer"
// web/src/presentation/bindings/commands/sign-in-callback.ts
export const completeSignIn = (identity: IdentityProvider, sessions: Sessions): Handler => async (c) => {
  const tokens = await identity.exchangeCode(c.req.query("code"));
  const session = await sessions.create({ tokens });

  setCookie(c, "__Host-session", session.id, { httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
  return c.redirect("/orders");
};

// web/src/presentation/bindings/api-proxy.ts
export const forwardToApi = (sessions: Sessions, api: ApiForwarder): Handler => async (c) => {
  const session = await sessions.find(getCookie(c, "__Host-session"));

  if (session === undefined) return c.body(null, 401);
  return api.forward(c.req.raw, { bearer: session.tokens.accessToken });
};
```
