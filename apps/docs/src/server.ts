import handler, { createServerEntry } from '@tanstack/react-start/server-entry';

import { createServerContent } from '#/root/server-content';
import { createServerFetch } from '#/root/server-fetch';

// biome-ignore lint/style/noDefaultExport: Start loads its server entry's default export
export default createServerEntry({
  // Why: building the content reads every page, so the server builds it once for its life.
  fetch: createServerFetch(handler, createServerContent(import.meta.env.BASE_URL)),
});
