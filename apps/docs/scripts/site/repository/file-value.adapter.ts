import { YAMLParseError } from 'yaml';
import type { z } from 'zod';

import { SourceError, SourceFailure } from '../domain/source/errors';

interface FileValueInput<TValue> {
  readonly filePath: string;
  readonly model: z.ZodType<TValue>;
  readonly parseYamlOrJson: () => unknown;
}

const createMalformedFileError = (filePath: string, cause: unknown): SourceError =>
  new SourceError(
    {
      code: SourceFailure.FileMalformed,
      details: {
        path: filePath,
      },
    },
    {
      cause,
    },
  );

/** @throws {SourceError} when the file holds no YAML or JSON, or no value the model takes */
const readFileValue = <TValue>({
  filePath,
  model,
  parseYamlOrJson,
}: FileValueInput<TValue>): TValue => {
  /** @throws {SourceError} when the file holds no YAML or JSON */
  const parseFile = (): unknown => {
    try {
      return parseYamlOrJson();
    } catch (error) {
      // Why: yaml throws a ReferenceError for an alias whose anchor the file never sets.
      if (
        error instanceof YAMLParseError ||
        error instanceof SyntaxError ||
        error instanceof ReferenceError
      ) {
        throw createMalformedFileError(filePath, error);
      }

      throw error;
    }
  };

  const checkedFile = model.safeParse(parseFile());

  if (!checkedFile.success) {
    throw createMalformedFileError(filePath, checkedFile.error);
  }

  return checkedFile.data;
};

export { readFileValue };
