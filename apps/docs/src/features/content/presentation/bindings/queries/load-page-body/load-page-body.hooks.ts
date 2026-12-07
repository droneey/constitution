import { use } from 'react';

import { useSuspenseQuery } from '@tanstack/react-query';

import type { MdxBody } from '#/libs/mdx-bodies';

import type { Page } from '../../../../domain/page/entities';
import { MdxBodiesContext } from '../../../providers';
import { createBodyQueryOptions } from '../../shared';

export function useLoadPageBody(page: Page): MdxBody {
  return useSuspenseQuery(createBodyQueryOptions(use(MdxBodiesContext), page)).data;
}
