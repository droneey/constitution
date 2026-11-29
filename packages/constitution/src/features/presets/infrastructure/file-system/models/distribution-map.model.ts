import { z } from 'zod';

const distributionEntryModel = z.strictObject({
  file: z.string(),
  package: z.string(),
});

const distributionMapModel = z.record(z.string(), distributionEntryModel);

export { distributionMapModel };
