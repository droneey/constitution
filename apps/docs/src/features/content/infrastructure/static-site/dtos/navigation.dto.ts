import { z } from 'zod';

import type { NavigationEntry } from '../../../application/contracts';
import { NavigationEntryKind } from '../../../application/contracts';

const pageDto = z.strictObject({
  icon: z.string().optional(),
  kind: z.literal(NavigationEntryKind.Page),
  title: z.string(),
  url: z.string(),
});

const linkDto = z.strictObject({
  icon: z.string().optional(),
  kind: z.literal(NavigationEntryKind.Link),
  title: z.string(),
  url: z.string(),
});

const separatorDto = z.strictObject({
  kind: z.literal(NavigationEntryKind.Separator),
  title: z.string(),
});

const entryDto: z.ZodType<NavigationEntry> = z.lazy(() =>
  z.discriminatedUnion('kind', [
    pageDto,
    linkDto,
    separatorDto,
    z.strictObject({
      entries: z.array(entryDto),
      icon: z.string().optional(),
      index: pageDto.optional(),
      kind: z.literal(NavigationEntryKind.Folder),
      title: z.string(),
    }),
  ]),
);

export const navigationDto = z.strictObject({
  entries: z.array(entryDto),
  title: z.string(),
});
