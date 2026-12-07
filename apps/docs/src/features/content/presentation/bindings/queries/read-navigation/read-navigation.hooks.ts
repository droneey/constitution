import { use } from 'react';

import { useSuspenseQuery } from '@tanstack/react-query';

import type { ReadNavigation } from '../../../../application/use-cases';
import { ReadNavigationContext } from '../../../providers';
import { createNavigationQueryOptions } from '../../shared';

export function useReadNavigation(): Awaited<ReturnType<ReadNavigation>> {
  return useSuspenseQuery(createNavigationQueryOptions(use(ReadNavigationContext))).data;
}
