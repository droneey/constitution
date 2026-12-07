import { createFileRoute, notFound } from '@tanstack/react-router';

import { openPageMarkdown } from '#/features/content';

// Stryker disable next-line StringLiteral: the router takes the route's address from its file; the string only types it
export const Route = createFileRoute('/docs/{$}.md')({
  server: {
    handlers: {
      /** @throws {NotFoundError} when no page has the Markdown address */
      // biome-ignore lint/style/useNamingConvention: TanStack Start keys a route's server handlers by their HTTP method
      GET: async ({ context, params, request }) =>
        new Response(
          await openPageMarkdown({
            // Stryker disable next-line StringLiteral: the router always fills the splat
            address: params._splat ?? '',
            findPageMarkdown: context.findPageMarkdown,
            notFound,
            signal: request.signal,
          }),
          {
            headers: {
              'Content-Type': 'text/markdown',
            },
          },
        ),
    },
  },
});
