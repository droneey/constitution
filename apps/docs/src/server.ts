import handler, { createServerEntry } from '@tanstack/react-start/server-entry';

import { createServerEntryFetch } from '#/root/server-entry';

// biome-ignore lint/style/noDefaultExport: Start loads its server entry's default export
export default createServerEntry({
  fetch: createServerEntryFetch(handler),
});
