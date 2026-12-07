import type { ServerEntry } from '@tanstack/react-start/server-entry';

import type { ServerContent } from './server-content';

const createServerFetch =
  (handler: ServerEntry, content: ServerContent): ServerEntry['fetch'] =>
  (request, options) =>
    handler.fetch(request, {
      ...options,
      context: content,
    });

export { createServerFetch };
