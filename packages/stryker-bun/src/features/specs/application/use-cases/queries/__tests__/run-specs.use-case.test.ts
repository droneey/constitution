import { describe, expect, it } from 'bun:test';

import { SpecRunStatus } from '../../../../domain/spec-run/value-objects';
import { UnitRelativePath, UnitSpecs } from '../../../../domain/unit-specs/value-objects';
import { createSpecRunnerFake } from '../../../contracts/__tests__/spec-runner.fake.ts';
import { createRunSpecs } from '../run-specs.use-case.ts';

const orderSpecPath = UnitRelativePath.create('src/__tests__/order.test.ts');
const shopSpecPath = UnitRelativePath.create('src/__tests__/shop.test.ts');
const orderPath = UnitRelativePath.create('src/order.ts');

const CONTEXT = {
  signal: new AbortController().signal,
  timeoutMs: 1000,
} as const;

const unitSpecs = UnitSpecs.create({
  edges: new Map([
    [
      orderSpecPath,
      [
        orderPath,
      ],
    ],
  ]),
  specPaths: [
    orderSpecPath,
    shopSpecPath,
  ],
});

describe('createRunSpecs', () => {
  it.each([
    {
      condition: 'it names no mutant',
      input: {
        isCoverageRecorded: false,
        unitSpecs,
      },
      specs: {
        isCoverageRecorded: false,
        specPaths: [
          orderSpecPath,
          shopSpecPath,
        ],
      },
      selectedSpecsRun: {
        failureText: shopSpecPath,
        specPaths: [
          orderSpecPath,
          shopSpecPath,
        ],
        status: SpecRunStatus.Failed,
      },
    },
    {
      condition: 'specs load the mutant’s file',
      input: {
        isCoverageRecorded: false,
        mutant: {
          filePath: orderPath,
          id: '7',
        },
        unitSpecs,
      },
      specs: {
        activeMutantId: '7',
        isCoverageRecorded: false,
        specPaths: [
          orderSpecPath,
        ],
      },
      selectedSpecsRun: {
        specPaths: [
          orderSpecPath,
        ],
        status: SpecRunStatus.Passed,
      },
    },
    {
      condition: 'no spec loads the mutant’s file',
      input: {
        isCoverageRecorded: false,
        mutant: {
          filePath: UnitRelativePath.create('src/lonely.ts'),
          id: '7',
        },
        unitSpecs,
      },
      specs: {
        activeMutantId: '7',
        isCoverageRecorded: false,
        specPaths: [],
      },
      selectedSpecsRun: {
        specPaths: [],
        status: SpecRunStatus.Passed,
      },
    },
    {
      condition: 'it records the coverage of every spec',
      input: {
        isCoverageRecorded: true,
        unitSpecs: UnitSpecs.create({
          edges: new Map(),
          specPaths: [
            orderSpecPath,
          ],
        }),
      },
      specs: {
        isCoverageRecorded: true,
        specPaths: [
          orderSpecPath,
        ],
      },
      selectedSpecsRun: {
        coverage: {
          perTest: {},
          static: {},
        },
        specPaths: [
          orderSpecPath,
        ],
        status: SpecRunStatus.Passed,
      },
    },
    {
      condition: 'the dry run names the specs that reached the mutant',
      input: {
        isCoverageRecorded: false,
        mutant: {
          coveringSpecPaths: [
            shopSpecPath,
          ],
          filePath: orderPath,
          hitLimit: 700,
          id: '7',
        },
        unitSpecs,
      },
      specs: {
        activeMutantId: '7',
        hitLimit: 700,
        isCoverageRecorded: false,
        specPaths: [
          shopSpecPath,
        ],
      },
      selectedSpecsRun: {
        failureText: shopSpecPath,
        specPaths: [
          shopSpecPath,
        ],
        status: SpecRunStatus.Failed,
      },
    },
  ])(
    'should run the specs the input selects in its context when $condition',
    async ({ input, selectedSpecsRun, specs }) => {
      // Arrange
      const specRunner = createSpecRunnerFake({
        failingPaths: [
          shopSpecPath,
        ],
      });

      // Act
      const run = await createRunSpecs({
        specRunner,
      })(input, CONTEXT);

      // Assert
      expect({
        calls: specRunner.calls,
        run,
      }).toStrictEqual({
        calls: [
          {
            context: CONTEXT,
            specs,
          },
        ],
        run: selectedSpecsRun,
      });
    },
  );
});
