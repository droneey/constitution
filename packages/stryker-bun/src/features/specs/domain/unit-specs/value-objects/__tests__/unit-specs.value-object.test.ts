import { describe, expect, it } from 'bun:test';

import { UnitRelativePath } from '../unit-relative-path.value-object.ts';
import { UnitSpecs } from '../unit-specs.value-object.ts';

const cartSpecPath = UnitRelativePath.create('src/__tests__/cart.test.ts');
const checkoutSpecPath = UnitRelativePath.create('src/__tests__/checkout.test.ts');
const cartPath = UnitRelativePath.create('src/cart.ts');
const checkoutPath = UnitRelativePath.create('src/checkout.ts');
const taxPath = UnitRelativePath.create('src/tax.ts');
const lonelyPath = UnitRelativePath.create('src/lonely.ts');
const pricePath = UnitRelativePath.create('src/price.ts');
const strayPath = UnitRelativePath.create('src/__tests__/stray.test.ts');

// Why: both specs import the price; the checkout spec reaches the tax directly and the cart
// through it, the cart spec the tax only through the cart, and the tax and the cart import each
// other.
const unitSpecs = UnitSpecs.create({
  edges: new Map([
    [
      cartSpecPath,
      [
        cartPath,
        pricePath,
      ],
    ],
    [
      cartPath,
      [
        taxPath,
      ],
    ],
    [
      checkoutSpecPath,
      [
        taxPath,
        checkoutPath,
        pricePath,
      ],
    ],
    [
      checkoutPath,
      [
        cartPath,
      ],
    ],
    [
      taxPath,
      [
        cartPath,
      ],
    ],
  ]),
  specPaths: [
    cartSpecPath,
    checkoutSpecPath,
  ],
});

describe('UnitSpecs.create', () => {
  it('should index each file by the files that import it directly', () => {
    // Act
    const { importersByPath } = unitSpecs;

    // Assert
    expect(importersByPath).toStrictEqual(
      new Map([
        [
          cartPath,
          [
            cartSpecPath,
            checkoutPath,
            taxPath,
          ],
        ],
        [
          taxPath,
          [
            cartPath,
            checkoutSpecPath,
          ],
        ],
        [
          pricePath,
          [
            cartSpecPath,
            checkoutSpecPath,
          ],
        ],
        [
          checkoutPath,
          [
            checkoutSpecPath,
          ],
        ],
      ]),
    );
  });
});

describe('UnitSpecs.selectSpecPaths', () => {
  it.each([
    {
      condition: 'no file is named',
      filePath: undefined,
      specPaths: [
        cartSpecPath,
        checkoutSpecPath,
      ],
    },
    {
      condition: 'the file is nearer to the earlier spec',
      filePath: cartPath,
      specPaths: [
        cartSpecPath,
        checkoutSpecPath,
      ],
    },
    {
      condition: 'both specs import the file',
      filePath: pricePath,
      specPaths: [
        cartSpecPath,
        checkoutSpecPath,
      ],
    },
    {
      condition: 'the file is nearer to the later spec',
      filePath: taxPath,
      specPaths: [
        checkoutSpecPath,
        cartSpecPath,
      ],
    },
    {
      condition: 'one spec alone reaches the file',
      filePath: checkoutPath,
      specPaths: [
        checkoutSpecPath,
      ],
    },
    {
      condition: 'no spec reaches the file',
      filePath: lonelyPath,
      specPaths: [],
    },
  ])(
    'should select the specs once each, the nearest first, when $condition',
    ({ filePath, specPaths }) => {
      // Act
      const selected = UnitSpecs.selectSpecPaths(unitSpecs, filePath);

      // Assert
      expect(selected).toStrictEqual(specPaths);
    },
  );

  it.each([
    {
      condition: 'both reach the file',
      coveringSpecPaths: [
        cartSpecPath,
        checkoutSpecPath,
      ],
      specPaths: [
        checkoutSpecPath,
        cartSpecPath,
      ],
    },
    {
      condition: 'one of the specs that reach the file covers it',
      coveringSpecPaths: [
        cartSpecPath,
      ],
      specPaths: [
        cartSpecPath,
      ],
    },
    {
      condition: 'the imports show no way from a covering spec to the file',
      coveringSpecPaths: [
        strayPath,
        cartSpecPath,
      ],
      specPaths: [
        cartSpecPath,
        strayPath,
      ],
    },
  ])(
    'should select only the covering specs, the nearest first, when $condition',
    ({ coveringSpecPaths, specPaths }) => {
      // Act
      const selected = UnitSpecs.selectSpecPaths(unitSpecs, taxPath, coveringSpecPaths);

      // Assert
      expect(selected).toStrictEqual(specPaths);
    },
  );
});
