import { z } from 'zod';

// Why: Stryker hands an ignorer Babel's path of a node, typed as no member; Babel holds the file's
// name in the options of its file, and a node it parsed holds its lines.
interface NodePathDto {
  readonly hub: {
    readonly file: {
      readonly opts: {
        readonly filename: string;
      };
    };
  };
  readonly node: {
    readonly loc: {
      readonly end: {
        readonly line: number;
      };
      readonly start: {
        readonly line: number;
      };
    };
  };
}

const lineSchema = z.object({
  line: z.number(),
});

const nodePathSchema: z.ZodType<NodePathDto> = z.object({
  hub: z.object({
    file: z.object({
      opts: z.object({
        filename: z.string(),
      }),
    }),
  }),
  node: z.object({
    loc: z.object({
      end: lineSchema,
      start: lineSchema,
    }),
  }),
});

export { nodePathSchema };
