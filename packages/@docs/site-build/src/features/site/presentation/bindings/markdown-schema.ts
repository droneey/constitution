import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

import { readSummary, readTitle } from '#/libs/mdast';

import type { ReadPageMarkdownUseCase } from '../../application/use-cases/queries';
import { AbsolutePath } from '../../domain/source/value-objects';

interface MarkdownFields {
  description: z.ZodDefault<z.ZodString>;
  icon: z.ZodDefault<z.ZodString> | z.ZodOptional<z.ZodString>;
  title: z.ZodDefault<z.ZodString>;
}

type MarkdownSchema = ReturnType<typeof pageSchema.extend<MarkdownFields>>;

/** @throws {InvalidValueError} when the file's path is relative */
const createMarkdownSchema =
  (
    readPageMarkdown: ReadPageMarkdownUseCase,
    findIcon: (filePath: AbsolutePath) => string | undefined,
  ) =>
  (context: { path: string }): MarkdownSchema => {
    const filePath = AbsolutePath.create(context.path);
    // Stryker disable next-line StringLiteral: a file the repository does not hold reads as any text with no title and no summary does
    const markdown = readPageMarkdown(filePath) ?? '';
    const icon = findIcon(filePath);

    return pageSchema.extend({
      description: z.string().default(readSummary(markdown)),
      icon: icon === undefined ? z.string().optional() : z.string().default(icon),
      title: z.string().default(readTitle(markdown) ?? filePath),
    });
  };

export type { MarkdownSchema };
export { createMarkdownSchema };
