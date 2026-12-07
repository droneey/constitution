import type { ReactElement } from 'react';

import { createFileRoute, notFound, useLocation, useRouter } from '@tanstack/react-router';

import type { Page } from '#/features/content';
import { openPage } from '#/features/content';
import { DocsErrorScreen, DocsPageScreen, formatDocsPageTitle } from '#/presentation';

import type { RouterContext } from '../../wiring';

function DocsRoute(): ReactElement {
  const page = Route.useLoaderData();
  const { href } = useLocation();

  return (
    <DocsPageScreen
      href={href}
      page={page}
    />
  );
}

function DocsError(): ReactElement {
  const router = useRouter();
  const { queryClient } = Route.useRouteContext();

  return (
    <DocsErrorScreen
      onRetry={async () => {
        await queryClient.resetQueries({
          predicate: (query) => query.state.status === 'error',
        });
        await router.invalidate();
      }}
    />
  );
}

/**
 * @throws {NotFoundError} when no page has the address
 * @throws {ExportError} when the site serves no list of its pages or no navigation in time, or
 * none it can read
 */
const loadDocsPage = ({
  context,
  params,
}: {
  context: RouterContext;
  params: {
    _splat?: string;
  };
}): Promise<Page> =>
  openPage({
    // Stryker disable next-line StringLiteral: the router always fills the splat, with the empty string for /docs itself
    address: params._splat ?? '',
    findPage: context.findPage,
    mdxBodies: context.mdxBodies,
    notFound,
    queryClient: context.queryClient,
    readNavigation: context.readNavigation,
  });

const buildHead = ({
  loaderData,
}: {
  loaderData?: Page;
}): {
  meta: {
    title: string;
  }[];
} => ({
  meta: [
    {
      title: formatDocsPageTitle(loaderData),
    },
  ],
});

// Stryker disable next-line StringLiteral: the router takes the route's address from its file; the string only types it
export const Route = createFileRoute('/docs/$')({
  component: DocsRoute,
  errorComponent: DocsError,
  head: buildHead,
  loader: loadDocsPage,
});
