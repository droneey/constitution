import { describe, expect, it } from 'bun:test';

import { catchFailure } from '#/__tests__/failure.fixtures.ts';

import { UnitRelativePath, UnitSpecs } from '../../../../domain/unit-specs/value-objects';
import { createImportGraphFake } from '../../../contracts/__tests__/import-graph.fake.ts';
import { createSpecFinderFake } from '../../../contracts/__tests__/spec-finder.fake.ts';
import { SpecSettingsError, SpecSettingsFailure } from '../../../errors';
import { createFindUnitSpecs } from '../find-unit-specs.use-case.ts';

const orderSpecPath = UnitRelativePath.create('src/__tests__/order.test.ts');
const shopSpecPath = UnitRelativePath.create('src/__tests__/shop.test.ts');
const orderPath = UnitRelativePath.create('src/order.ts');
const pricePath = UnitRelativePath.create('src/price.ts');
const shopPath = UnitRelativePath.create('src/shop.ts');

const importGraph = createImportGraphFake({
  [orderSpecPath]: [
    orderPath,
  ],
  [shopSpecPath]: [
    shopPath,
    pricePath,
  ],
  [orderPath]: [
    pricePath,
  ],
  [pricePath]: [
    orderPath,
  ],
  [shopPath]: [
    pricePath,
    orderPath,
  ],
  'src/lonely.ts': [
    pricePath,
  ],
});

describe('createFindUnitSpecs', () => {
  it("should find the unit's specs with every import their imports reach", () => {
    // Arrange
    const findUnitSpecs = createFindUnitSpecs({
      importGraph,
      specFinder: createSpecFinderFake([
        orderSpecPath,
        shopSpecPath,
      ]),
    });

    // Act
    const unitSpecs = findUnitSpecs();

    // Assert
    expect(unitSpecs).toStrictEqual(
      UnitSpecs.create({
        edges: new Map([
          [
            orderSpecPath,
            [
              orderPath,
            ],
          ],
          [
            shopSpecPath,
            [
              shopPath,
              pricePath,
            ],
          ],
          [
            orderPath,
            [
              pricePath,
            ],
          ],
          [
            shopPath,
            [
              pricePath,
              orderPath,
            ],
          ],
          [
            pricePath,
            [
              orderPath,
            ],
          ],
        ]),
        specPaths: [
          orderSpecPath,
          shopSpecPath,
        ],
      }),
    );
  });

  it('should fail as the finder does when the settings of the specs are missing', async () => {
    // Arrange
    const findUnitSpecs = createFindUnitSpecs({
      importGraph,
      specFinder: createSpecFinderFake(
        new SpecSettingsError({
          code: SpecSettingsFailure.Missing,
          fileName: 'bunfig.mutation.toml',
        }),
      ),
    });

    // Act
    const failure = await catchFailure({
      call: findUnitSpecs,
      kind: SpecSettingsError,
    });

    // Assert
    expect(failure?.details).toStrictEqual({
      code: SpecSettingsFailure.Missing,
      fileName: 'bunfig.mutation.toml',
    });
  });
});
