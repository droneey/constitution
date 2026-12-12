---
level: must
fact-type: code-declares-declaration
about:
  role: code
  concept: loader
with: []
tightens: null
---

Every **screen** loads its data in its **route**'s **loader**,
starting its **reads** together before it renders.
The **loader** declares the search params it reads in `loaderDeps`.
It starts each **read** through the query client,
as `ensureQueryData` of the **read**'s `queryOptions`,
and `defaultPreloadStaleTime: 0` keeps the **router**'s own copy of loader data from answering a
**read**.
Its **error** **component**'s **retry** resets the failed **reads** in the query client
and invalidates the **router**.
The root **route** declares the not-found **component**.
The **router** alone writes the head, through `<HeadContent/>`.
Each **screen**'s metadata reaches its **route**'s `head` from the **surface** of the **screen**'s
**module**.

## Why

Reads in components waterfall, an undeclared search param serves one set's data for another,
a retry that only re-renders replays the failure, and a second head writer fights the router —
TanStack Router.

## Examples

```ts title="Avoid"
export const Route = createFileRoute('/orders/')({
  validateSearch: parseOrdersSearch,
  loader: ({ context, location }) =>
    context.queryClient.ensureQueryData(
      buildOrdersQueryOptions(context.useCases.listOrders, parseOrdersSearch(location.search)),
    ),
});
```

```ts title="Prefer"
export const Route = createFileRoute('/orders/')({
  validateSearch: parseOrdersSearch,
  loaderDeps: ({ search: { page, status } }) => ({ page, status }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(buildOrdersQueryOptions(context.useCases.listOrders, deps)),
});
```

```tsx title="Avoid"
const RootLayout = (): ReactElement => (
  <>
    <title>{t`Shop`}</title>
    <Outlet />
  </>
);

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});
```

```tsx title="Prefer"
const RootLayout = (): ReactElement => (
  <>
    <HeadContent />
    <Outlet />
  </>
);

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundScreen,
});
```
