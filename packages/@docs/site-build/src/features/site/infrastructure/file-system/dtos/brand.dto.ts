import { z } from 'zod';

const brandDto = z.looseObject({
  tagline: z.string(),
});

export { brandDto };
