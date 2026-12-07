import { createFileRoute } from '@tanstack/react-router';

// Stryker disable next-line StringLiteral: the router takes the route's address from its file; the string only types it
export const Route = createFileRoute('/api/search')({
  server: {
    handlers: {
      // biome-ignore lint/style/useNamingConvention: TanStack Start keys a route's server handlers by their HTTP method
      GET: async ({ context, request }) =>
        new Response(await context.readSearchIndex(request.signal), {
          headers: {
            'Content-Type': 'application/json',
          },
        }),
    },
  },
});
