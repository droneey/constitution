import { z } from 'zod';

import type { PageAddress } from '../../../domain/page/value-objects';
import { PageAddress as PageAddressValue } from '../../../domain/page/value-objects';

export const pagesDto = z.array(
  z.strictObject({
    address: z.custom<PageAddress>(PageAddressValue.checkIsPageAddress),
    collection: z.string(),
    description: z.string(),
    path: z.string(),
    title: z.string(),
  }),
);
