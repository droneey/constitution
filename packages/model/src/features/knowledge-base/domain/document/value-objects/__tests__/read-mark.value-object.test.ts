import { describe, expect, it } from 'bun:test';

import {
  checkHoldsMark,
  MarkNamespace,
  variableMark,
  writeMark,
  writeMarkOpening,
  writeMarkPattern,
  writeVariable,
} from '../read-mark.value-object';

// Why: Biome's noTemplateCurlyInString refuses a `${` in a plain string, so the dollar is written apart.
const DOLLAR = '$';

describe('writeVariable', () => {
  it('should write a name as the variable a text reads', () => {
    // Act
    const written = writeVariable('unit.top');

    // Assert
    expect(written).toBe(`${DOLLAR}{unit.top}`);
  });
});

describe('writeMark', () => {
  it('should write a name of a namespace as the variable a text reads', () => {
    // Act
    const written = writeMark(MarkNamespace.Parameter, 'ext');

    // Assert
    expect(written).toBe(`${DOLLAR}{parameter.ext}`);
  });
});

describe('writeMarkOpening', () => {
  it("should write the opening of a namespace's marks", () => {
    // Act
    const written = writeMarkOpening(MarkNamespace.Marker);

    // Assert
    expect(written).toBe(`${DOLLAR}{marker.`);
  });
});

describe('checkHoldsMark', () => {
  it.each<{
    readonly condition: string;
    readonly holdsMark: boolean;
    readonly text: string;
  }>([
    {
      condition: 'it writes a variable',
      holdsMark: true,
      text: `src/${DOLLAR}{unit.top}/a`,
    },
    {
      condition: 'its dollar and brace stand apart',
      holdsMark: false,
      text: 'src/$a/{b}',
    },
  ])('should hold a text to read a mark: $holdsMark when $condition', ({ holdsMark, text }) => {
    // Act
    const answer = checkHoldsMark(text);

    // Assert
    expect(answer).toBe(holdsMark);
  });
});

describe('writeMarkPattern', () => {
  it.each<{
    readonly condition: string;
    readonly read: string;
    readonly text: string;
  }>([
    {
      condition: 'the mark writes one of the names given',
      read: '<leaf>',
      text: `${DOLLAR}{unit.leaf}`,
    },
    {
      condition: 'the mark writes another name',
      read: `${DOLLAR}{unit.depth}`,
      text: `${DOLLAR}{unit.depth}`,
    },
  ])("should read a namespace's mark as $read when $condition", ({ read, text }) => {
    // Arrange
    const unitStart = new RegExp(writeMarkPattern(MarkNamespace.Unit, 'top|leaf'));

    // Act
    const replaced = text.replace(unitStart, '<$<id>>');

    // Assert
    expect(replaced).toBe(read);
  });
});

describe('variableMark', () => {
  it('should read the namespace and the name of each variable a text writes', () => {
    // Act
    const read = `${DOLLAR}{unit.top}/${DOLLAR}{parameter.ext-word}`.replaceAll(
      variableMark,
      '<$<namespace>|$<name>>',
    );

    // Assert
    expect(read).toBe('<unit|top>/<parameter|ext-word>');
  });
});
