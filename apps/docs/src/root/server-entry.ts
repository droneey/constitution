import type { ServerEntry } from '@tanstack/react-start/server-entry';

import { createServerContent } from './server-content';
import { createServerFetch } from './server-fetch';

// Why: building the content reads every page, so the server builds it once for its life.
export const createServerEntryFetch = (handler: ServerEntry): ServerEntry['fetch'] =>
  createServerFetch(handler, createServerContent(import.meta.env.BASE_URL));
