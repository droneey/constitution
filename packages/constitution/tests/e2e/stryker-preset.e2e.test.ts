import { describe, expect, it } from 'bun:test';

import { appliedConfig, mutationOf, widestWarnings } from './stryker-preset.fixtures';

const STRYKER_RUN_MS = 60_000;

const MARKED_SOURCE = `export const counts = { logged: 0 };\n\nconst logger = { info: (message: string): void => {\n  counts.logged += 1;\n} };\n\nexport const total = (price: number, tax: number): number => {\n  if (price < 0) {\n    // Stryker disable next-line StringLiteral: the text only a person reads\n    throw new Error('A price is never negative');\n  }\n  // Stryker disable next-line StringLiteral: the text only a person reads\n  logger.info('Totalled');\n  return price + tax;\n};\n`;
const unmarkedSource = MARKED_SOURCE.replaceAll(/ *\/\/ Stryker disable next-line.*\n/g, '');
const LOGGED_SPEC = `import { expect, test } from 'bun:test';\n\nimport { counts, total } from '../order.utils';\n\ntest('should add the tax when both are set', () => {\n  expect(total(10, 2)).toBe(12);\n});\n\ntest('should refuse a negative price', () => {\n  expect(() => total(-1, 2)).toThrow();\n});\n\ntest('should take a zero price', () => {\n  expect(total(0, 2)).toBe(2);\n});\n\ntest('should log once when it totals', () => {\n  const before = counts.logged;\n  total(10, 2);\n  expect(counts.logged - before).toBe(1);\n});\n`;

const MESSAGES = "export const refusedMessage = 'A price is never negative';\n";

const specOf = (input: { condition: string; price: number; tax: number }): string =>
  `import { expect, test } from 'bun:test';\n\nimport { total } from '../order.utils';\n\ntest('should add the tax when ${input.condition}', () => {\n  expect(total(${String(input.price)}, ${String(input.tax)})).toBe(${String(input.price + input.tax)});\n});\n`;

describe("the configuration Stryker's presets write", () => {
  it(
    'should load in Stryker with no option it warns of when a unit follows every block Stryker is configured for',
    () => {
      // Arrange
      const spec = specOf({
        condition: 'both are set',
        price: 10,
        tax: 2,
      });

      // Act
      const run = widestWarnings(spec);

      // Assert
      expect(run).toStrictEqual({
        passed: true,
        warnings: [],
      });
    },
    STRYKER_RUN_MS,
  );

  it(
    'should fail the run and report the survivor when a mutant survives',
    () => {
      // Arrange
      const spec = specOf({
        condition: 'both are zero',
        price: 0,
        tax: 0,
      });

      // Act
      const mutation = mutationOf({
        spec,
      });

      // Assert
      expect(mutation).toStrictEqual({
        passed: false,
        survivors: 1,
      });
    },
    STRYKER_RUN_MS,
  );

  it(
    'should pass the run when the spec kills every mutant',
    () => {
      // Arrange
      const spec = specOf({
        condition: 'both are set',
        price: 10,
        tax: 2,
      });

      // Act
      const mutation = mutationOf({
        spec,
      });

      // Assert
      expect(mutation).toStrictEqual({
        passed: true,
        survivors: 0,
      });
    },
    STRYKER_RUN_MS,
  );

  it.each([
    {
      condition: 'each line of text only a person reads is marked',
      mutation: {
        passed: true,
        survivors: 0,
      },
      source: MARKED_SOURCE,
    },
    {
      condition: 'no line of text only a person reads is marked',
      mutation: {
        passed: false,
        survivors: 2,
      },
      source: unmarkedSource,
    },
  ])(
    'should leave out the text of an error and of a log call only by its mark when $condition',
    ({ mutation, source }) => {
      // Act
      const run = mutationOf({
        source,
        spec: LOGGED_SPEC,
      });

      // Assert
      expect(run).toStrictEqual(mutation);
    },
    STRYKER_RUN_MS,
  );

  it.each([
    {
      blocks: [
        'localization',
      ],
      condition: 'the unit follows localization',
      mutation: {
        passed: true,
        survivors: 0,
      },
    },
    {
      blocks: [],
      condition: 'the unit follows no localization, whose messages file it marks',
      mutation: {
        passed: false,
        survivors: 1,
      },
    },
  ])(
    "should leave out the mutants of a messages file only by its block's pattern when $condition",
    ({ blocks, mutation }) => {
      // Act
      const run = mutationOf({
        blocks,
        files: {
          'src/order.messages.ts': MESSAGES,
        },
        spec: specOf({
          condition: 'both are set',
          price: 10,
          tax: 2,
        }),
      });

      // Assert
      expect(run).toStrictEqual(mutation);
    },
    STRYKER_RUN_MS,
  );

  it('should run each mutant through bun test with its mutation configuration when the preset sets the test runner', () => {
    // Act
    const { commandRunner, plugins, testRunner } = appliedConfig();

    // Assert
    expect({
      command: commandRunner.command,
      plugins,
      testRunner,
    }).toStrictEqual({
      command: 'bun --config=./bunfig.mutation.toml test --bail',
      plugins: undefined,
      testRunner: 'command',
    });
  });
});
