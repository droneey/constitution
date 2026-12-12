import { z } from 'zod';

// Why: the document's policy runs no script built from a string,
// and zod probes for one as it builds each object schema,
// so this is set before any module that builds one is evaluated.
z.config({
  jitless: true,
});
