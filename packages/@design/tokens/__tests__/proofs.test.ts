import { describe, expect, it } from 'bun:test';

import {
  aliasTokenCases,
  COLOUR_TYPE,
  checkRefersToSharedToken,
  computeContrast,
  computeGridRemainder,
  computeLineHeightRemainder,
  contrastCases,
  defaultModeName,
  definedTokenPaths,
  findOwnType,
  findTypeInFile,
  gridTokenPaths,
  leadingTokenPaths,
  listBrandTokenPaths,
  listDefiningPlaces,
  listFilesOutsideTiers,
  listOwnPaths,
  listPartsBeyondPrimitives,
  listReferences,
  modeNames,
  modeTokenCases,
  primitiveTokenCases,
  themeTokenCases,
} from './proofs.fixtures';

describe('the default theme', () => {
  it.each(contrastCases)(
    'should give $foreground on $background at least $minimum:1 in the $modeName mode',
    (pair) => {
      // Act
      const contrast = computeContrast(pair);

      // Assert
      expect(contrast).toBeGreaterThanOrEqual(pair.minimum);
    },
  );

  it.each(gridTokenPaths)('should keep %s on the 4-pixel grid', (tokenPath) => {
    // Act
    const remainder = computeGridRemainder(tokenPath);

    // Assert
    expect(remainder).toBe(0);
  });

  it.each(leadingTokenPaths)('should give the line of %s whole even pixels', (leadingPath) => {
    // Act
    const remainder = computeLineHeightRemainder(leadingPath);

    // Assert
    expect(remainder).toBe(0);
  });
});

describe('the modes', () => {
  it('should name one of the theme modifier contexts as its default', () => {
    // Act
    const defaultName = String(defaultModeName);

    // Assert
    expect(modeNames).toContain(defaultName);
  });

  it.each(modeNames)('should declare in the %s mode the tokens every mode declares', (modeName) => {
    // Act
    const ownPaths = listOwnPaths(modeName);

    // Assert
    expect(ownPaths).toStrictEqual(listOwnPaths(String(modeNames[0])));
  });

  it.each(modeTokenCases)(
    'should hold only a colour in $tokenPath of the $modeName mode',
    ({ modeName, tokenPath }) => {
      // Act
      const type = findOwnType(modeName, tokenPath);

      // Assert
      expect(type).toBe(COLOUR_TYPE);
    },
  );

  it.each(modeTokenCases)(
    'should refer $tokenPath of the $modeName mode to one token of the shared sets',
    ({ modeName, tokenPath }) => {
      // Act
      const isSharedReference = checkRefersToSharedToken(modeName, tokenPath);

      // Assert
      expect(isSharedReference).toBe(true);
    },
  );
});

describe('the token tiers', () => {
  it('should keep every token file in the folder of its tier', () => {
    // Act
    const fileNames = listFilesOutsideTiers();

    // Assert
    expect(fileNames).toStrictEqual([]);
  });

  it.each(primitiveTokenCases)(
    'should hold a raw value in $tokenPath of $fileName',
    (fileToken) => {
      // Act
      const references = listReferences(fileToken);

      // Assert
      expect(references).toStrictEqual([]);
    },
  );

  it.each(aliasTokenCases)(
    'should refer $tokenPath of $fileName to primitives alone',
    (fileToken) => {
      // Act
      const parts = listPartsBeyondPrimitives(fileToken);

      // Assert
      expect(parts).toStrictEqual([]);
    },
  );

  it.each(themeTokenCases)(
    'should hold only a colour in $tokenPath of $fileName',
    ({ fileName, tokenPath }) => {
      // Act
      const type = findTypeInFile(fileName, tokenPath);

      // Assert
      expect(type).toBe(COLOUR_TYPE);
    },
  );

  it.each(definedTokenPaths)(
    'should define %s in one file, when the mode files count as one',
    (tokenPath) => {
      // Act
      const places = listDefiningPlaces(tokenPath);

      // Assert
      expect(places).toHaveLength(1);
    },
  );

  it("should hold exactly the eleven steps of the accent's scale in the brand file", () => {
    // Act
    const tokenPaths = listBrandTokenPaths();

    // Assert
    expect(tokenPaths).toStrictEqual([
      'color.brand.50',
      'color.brand.100',
      'color.brand.200',
      'color.brand.300',
      'color.brand.400',
      'color.brand.500',
      'color.brand.600',
      'color.brand.700',
      'color.brand.800',
      'color.brand.900',
      'color.brand.950',
    ]);
  });
});
