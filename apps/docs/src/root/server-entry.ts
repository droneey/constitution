import type { ServerEntry } from '@tanstack/react-start/server-entry';

import { createServerContent } from './server-content';
import { createServerFetch } from './server-fetch';

// Why: the content is read once and kept, so every request is handed the same one.
export const createServerEntryFetch = (handler: ServerEntry): ServerEntry['fetch'] =>
  createServerFetch(handler, createServerContent(import.meta.env.BASE_URL));
