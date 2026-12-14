import { z } from 'zod';

// Why: the manifest holds many fields of other tools, and only its version is read.
const manifestDto = z.object({
  version: z.string(),
});

export { manifestDto };
