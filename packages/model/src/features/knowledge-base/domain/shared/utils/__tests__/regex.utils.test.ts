import { describe, expect, it } from 'bun:test';

import { escapeRegex } from '../regex.utils';

describe('escapeRegex', () => {
  it('should escape every syntax character, the slash and the hyphen', () => {
    // Arrange
    const text = String.raw`a.b*c+d?e^f$g(h)i[j]k{l}m|n/o-p\q`;

    // Act
    const escaped = escapeRegex(text);

    // Assert
    expect(escaped).toBe(String.raw`a\.b\*c\+d\?e\^f\$g\(h\)i\[j\]k\{l\}m\|n\/o\-p\\q`);
  });

  it('should leave every other character as it is', () => {
    // Arrange
    const text = 'a&b~c#d e_f';

    // Act
    const escaped = escapeRegex(text);

    // Assert
    expect(escaped).toBe('a&b~c#d e_f');
  });

  it.each<{
    readonly condition: string;
    readonly isMatched: boolean;
    readonly text: string;
  }>([
    {
      condition: 'when the text is the escaped one',
      isMatched: true,
      text: '.droneey/constitution/presets.gen',
    },
    {
      condition: 'when a dot of the escaped text is another character',
      isMatched: false,
      text: 'xdroneey/constitution/presets-gen',
    },
  ])('should match the escaped text literally: $isMatched $condition', ({ isMatched, text }) => {
    // Act
    const pattern = new RegExp(`^${escapeRegex('.droneey/constitution/presets.gen')}$`);

    // Assert
    expect(pattern.test(text)).toBe(isMatched);
  });
});
