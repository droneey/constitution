import { z } from 'zod';

const manifestDto = z.looseObject({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
});

export { manifestDto };
