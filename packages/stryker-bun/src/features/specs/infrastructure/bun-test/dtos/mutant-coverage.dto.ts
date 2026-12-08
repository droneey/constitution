import { z } from 'zod';

import type { MutantCoverage } from '../../../domain/spec-run/value-objects';

const hitCountsSchema = z.record(z.string(), z.number());

const mutantCoverageSchema: z.ZodType<MutantCoverage> = z.object({
  perTest: z.record(z.string(), hitCountsSchema),
  static: hitCountsSchema,
});

export { mutantCoverageSchema };
