import { describe, expect, it } from 'bun:test';

import fc from 'fast-check';

import { UnitRelativePath } from '../unit-relative-path.value-object.ts';

describe('UnitRelativePath', () => {
  it.each([
    {
      condition: 'it names a file inside the unit',
      isUnitRelativePath: true,
      text: 'src/order.ts',
    },
    {
      condition: 'it names the unit itself',
      isUnitRelativePath: true,
      text: '',
    },
    {
      condition: 'a name only starts with two dots',
      isUnitRelativePath: true,
      text: 'src/..order.ts',
    },
    {
      condition: 'it starts at the root of the disk',
      isUnitRelativePath: false,
      text: '/src/order.ts',
    },
    {
      condition: 'it leaves the unit',
      isUnitRelativePath: false,
      text: 'src/../../order.ts',
    },
    {
      condition: 'it enters an installed dependency',
      isUnitRelativePath: false,
      text: 'src/node_modules/order/index.ts',
    },
  ])(
    'should tell a path of the unit’s own files when $condition',
    ({ isUnitRelativePath, text }) => {
      // Act
      const isFound = UnitRelativePath.checkIs(text);

      // Assert
      expect(isFound).toBe(isUnitRelativePath);
    },
  );

  it('should build a path of the unit from its text', () => {
    // Act
    const path = UnitRelativePath.create('src/order.ts');

    // Assert
    expect(path).toBe(UnitRelativePath.create('src/order.ts'));
  });

  it('should refuse a path that leaves the unit as a defect', () => {
    // Act
    const creating = () => UnitRelativePath.create('../order.ts');

    // Assert
    expect(creating).toThrow(Error);
  });
});

const pathTexts = fc
  .tuple(
    fc.constantFrom('', '/'),
    fc.array(fc.constantFrom('', '.', '..', '..order.ts', 'node_modules', 'order.ts', 'src'), {
      maxLength: 4,
    }),
  )
  .map(([start, names]) => `${start}${names.join('/')}`);

const checkBuildsItsTextOrRefuses = (text: string): boolean => {
  try {
    return UnitRelativePath.create(text) === text && UnitRelativePath.checkIs(text);
  } catch (error) {
    return error instanceof Error && !UnitRelativePath.checkIs(text);
  }
};

describe('UnitRelativePath, for any path text', () => {
  it('should build the path of its text, or refuse it as a defect when it names no file of the unit', () => {
    // Act
    const asserting = () => fc.assert(fc.property(pathTexts, checkBuildsItsTextOrRefuses));

    // Assert
    expect(asserting).not.toThrow();
  });
});
