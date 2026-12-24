import { createSiteContentFake } from '#/__tests__/content.fake';

const ORIGIN = 'http://localhost';

interface ServerRoute {
  readonly fullPath: string;
  readonly options: {
    readonly server?:
      | {
          readonly handlers?: unknown;
        }
      | undefined;
  };
}

interface RouteRequest {
  readonly content?: ReturnType<typeof createSiteContentFake>;
  readonly params?: Readonly<Record<string, string>>;
}

export const requestRoute = async (
  { fullPath, options }: ServerRoute,
  { content = createSiteContentFake(), params = {} }: RouteRequest = {},
): Promise<Response> => {
  const handlers = options.server?.handlers;

  if (
    typeof handlers !== 'object' ||
    handlers === null ||
    !('GET' in handlers) ||
    typeof handlers.GET !== 'function'
  ) {
    throw new TypeError('the route serves no GET');
  }

  const response: unknown = await handlers.GET({
    context: content,
    params,
    request: new Request(new URL(fullPath, ORIGIN)),
  });

  if (!(response instanceof Response)) {
    throw new TypeError('the handler answered with no response');
  }

  return response;
};
