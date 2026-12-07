import { describe, expect, it } from 'bun:test';

import { UnreadableBrandError } from '../../../application/errors';
import { MalformedBrandError } from '../../../domain/brand/errors';
import { ExitCode } from '../../constants';
import { createGenerateBrandProgram } from '../generate-brand.cli';
import {
  formatDefect,
  formatMalformedFailure,
  formatUnreadableFailure,
  formatUsageFailure,
  HELP,
} from '../generate-brand.messages';

interface Run {
  readonly code: ExitCode;
  readonly errors: readonly string[];
  readonly generations: number;
  readonly output: readonly string[];
}

const runBrand = async (argv: readonly string[], failure?: unknown): Promise<Run> => {
  const output: string[] = [];
  const errors: string[] = [];
  const generations: unknown[] = [];
  const code = await createGenerateBrandProgram({
    generateBrand: async () => {
      generations.push(argv);

      if (failure !== undefined) {
        throw failure;
      }
    },
    write: (text) => {
      output.push(text);
    },
    writeError: (text) => {
      errors.push(text);
    },
  }).run(argv);

  return {
    code,
    errors,
    generations: generations.length,
    output,
  };
};

describe('brand', () => {
  it('should generate the brand once and print nothing when it is asked to generate', async () => {
    // Act
    const run = await runBrand([
      'generate',
    ]);

    // Assert
    expect(run).toStrictEqual({
      code: ExitCode.Success,
      errors: [],
      generations: 1,
      output: [],
    });
  });

  it.each([
    {
      argv: [
        '--help',
      ],
    },
    {
      argv: [
        '-h',
      ],
    },
    {
      argv: [
        'generate',
        '--help',
      ],
    },
    {
      argv: [
        'generate',
        '-h',
      ],
    },
  ])(
    'should print the help on the output and generate nothing when it is run with $argv',
    async ({ argv }) => {
      // Act
      const run = await runBrand(argv);

      // Assert
      expect(run).toStrictEqual({
        code: ExitCode.Success,
        errors: [],
        generations: 0,
        output: [
          HELP,
        ],
      });
    },
  );

  it.each([
    {
      argument: undefined,
      argv: [],
    },
    {
      argument: 'render',
      argv: [
        'render',
      ],
    },
    {
      argument: '--force',
      argv: [
        'generate',
        '--force',
      ],
    },
    {
      argument: '--help',
      argv: [
        '--help',
        'generate',
      ],
    },
    {
      argument: '-h',
      argv: [
        'generate',
        '-h',
        'now',
      ],
    },
    {
      argument: 'render',
      argv: [
        'render',
        '--help',
      ],
    },
    {
      argument: undefined,
      argv: [
        'generate',
        'generate',
      ],
    },
  ])(
    'should refuse the run as a usage error, naming $argument, when it is run with $argv',
    async ({ argument, argv }) => {
      // Act
      const run = await runBrand(argv);

      // Assert
      expect(run).toStrictEqual({
        code: ExitCode.Usage,
        errors: [
          formatUsageFailure(argument),
        ],
        generations: 0,
        output: [],
      });
    },
  );

  it.each([
    {
      code: ExitCode.Failure,
      condition: 'the brand cannot be read',
      failure: new UnreadableBrandError('brand.yaml'),
      message: formatUnreadableFailure('brand.yaml'),
    },
    {
      code: ExitCode.Failure,
      condition: 'the brand is malformed',
      failure: new MalformedBrandError([
        'version',
        'accent',
      ]),
      message: formatMalformedFailure([
        'version',
        'accent',
      ]),
    },
    {
      code: ExitCode.Defect,
      condition: 'anything else fails',
      failure: new RangeError('broken'),
      message: undefined,
    },
  ])(
    'should end with its code and its message on the error stream when $condition',
    async ({ code, failure, message }) => {
      // Act
      const run = await runBrand(
        [
          'generate',
        ],
        failure,
      );

      // Assert
      expect(run).toStrictEqual({
        code,
        errors: [
          message ?? formatDefect(failure),
        ],
        generations: 1,
        output: [],
      });
    },
  );
});
