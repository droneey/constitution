import { use } from 'react';

import type { UseQueryResult } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';

import type { ListReleases } from '../../../../application/use-cases';
import { ListReleasesContext } from '../../../providers';
import { createReleasesQueryOptions } from '../../shared';

export function useListReleases(): UseQueryResult<Awaited<ReturnType<ListReleases>>> {
  return useQuery(createReleasesQueryOptions(use(ListReleasesContext)));
}
