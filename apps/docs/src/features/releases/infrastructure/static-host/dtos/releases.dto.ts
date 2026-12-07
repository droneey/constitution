import { z } from 'zod';

import { Version } from '../../../domain/release/value-objects';

const versionDto = z.custom<Version>(Version.checkIsVersion);

// Why: tolerant, since an old release's site reads the list a later release writes.
export const releasesDto = z.object({
  latest: versionDto,
  versions: z.array(versionDto).readonly(),
});
