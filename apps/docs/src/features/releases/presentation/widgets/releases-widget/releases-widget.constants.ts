import type { QueryStatus } from '@tanstack/react-query';

export const releasesNotes: Readonly<Record<QueryStatus, string | undefined>> = {
  error: 'Versions unavailable',
  pending: 'Loading versions…',
  success: undefined,
};
