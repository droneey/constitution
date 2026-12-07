import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { SourceError, SourceFailure } from '../../domain/source/errors';
import { readFileValue } from '../file-value.adapter';
import { manifestModel } from '../models';

const manifestTexts = fc.oneof(
  fc
    .tuple(fc.constantFrom('1.2.3', 'v1.2.3', 'next'), fc.constantFrom('', ', "name": "book"'))
    .map(([version, rest]) => `{ "version": "${version}"${rest} }`),
  fc.json({
    maxDepth: 2,
  }),
  fc.string({
    maxLength: 8,
  }),
);

const checkReadsOrRefuses = (text: string): boolean => {
  try {
    const manifest = readFileValue({
      filePath: 'package.json',
      model: manifestModel,
      parseYamlOrJson: () => JSON.parse(text),
    });

    return /^\d+\.\d+\.\d+$/.test(manifest.version);
  } catch (error) {
    return error instanceof SourceError && error.code === SourceFailure.FileMalformed;
  }
};

describe('readFileValue, for any text', () => {
  it('should read the value the model takes, or fail as malformed', () => {
    // Act
    const assertProperty = () => fc.assert(fc.property(manifestTexts, checkReadsOrRefuses));

    // Assert
    expect(assertProperty).not.toThrow();
  });
});
