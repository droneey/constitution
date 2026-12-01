import { use } from 'react';

import type { IsScreenNarrow } from '../../../../application/use-cases/queries/is-screen-narrow';
import { IsScreenNarrowContext } from './is-screen-narrow.context';

export function useIsScreenNarrow(): IsScreenNarrow | undefined {
  return use(IsScreenNarrowContext);
}
