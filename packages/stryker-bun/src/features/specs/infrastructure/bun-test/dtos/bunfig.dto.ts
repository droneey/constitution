import { z } from 'zod';

// Why: `bun test` defaults each setting left out.
interface BunfigDto {
  readonly test: {
    readonly pathIgnorePatterns: readonly string[];
    readonly root: string;
  };
}

// Stryker disable next-line StringLiteral: a path resolves an empty name to its folder, as it does `.`
const UNIT_FOLDER_PATH = '.';

const bunfigSchema: z.ZodType<BunfigDto> = z.object({
  test: z
    .object({
      // Stryker disable next-line ArrayDeclaration: a pattern that names no spec leaves out none, as no pattern does
      pathIgnorePatterns: z.array(z.string()).default([]),
      root: z.string().prefault(UNIT_FOLDER_PATH),
    })
    .prefault({}),
});

export type { BunfigDto };
export { bunfigSchema };
