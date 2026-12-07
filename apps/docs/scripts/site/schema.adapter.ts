import { readFileSync } from 'node:fs';

import { pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

import { AbsolutePath } from './domain/source/value-objects';
import { readSummary, readTitle } from './markdown';

interface MarkdownFields {
  description: z.ZodDefault<z.ZodString>;
  icon: z.ZodDefault<z.ZodString> | z.ZodOptional<z.ZodString>;
  title: z.ZodDefault<z.ZodString>;
}

type MarkdownSchema = ReturnType<typeof pageSchema.extend<MarkdownFields>>;

/** @throws {InvalidValueError} when the file's path is relative */
const createMarkdownSchema =
  (findIcon: (filePath: AbsolutePath) => string | undefined) =>
  (context: { path: string }): MarkdownSchema => {
    const filePath = AbsolutePath.create(context.path);
    // Stryker disable next-line StringLiteral: Bun reads text whatever the encoding names
    const markdown = readFileSync(filePath, 'utf8');
    const icon = findIcon(filePath);

    return pageSchema.extend({
      description: z.string().default(readSummary(markdown)),
      icon: icon === undefined ? z.string().optional() : z.string().default(icon),
      title: z.string().default(readTitle(markdown) ?? filePath),
    });
  };

export { createMarkdownSchema };
