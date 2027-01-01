import { describe, expect, it } from 'bun:test';

import { UnusableConfirmWordsError } from '../../errors';
import type { ConfirmWordsInput } from '../../types';
import { ConfirmWords } from '../confirm-words.value-object';

const catchRefusal = (words: ConfirmWordsInput): unknown => {
  try {
    return ConfirmWords.create(words);
  } catch (error) {
    return error instanceof UnusableConfirmWordsError
      ? {
          code: error.code,
          words: error.words,
        }
      : error;
  }
};

describe('ConfirmWords.create', () => {
  it('should key each word by its whole first letter when the letter lies beyond the basic plane', () => {
    // Arrange
    const words = {
      no: '\u{1D4C3}o',
      yes: '\u{1D4CE}es',
    };

    // Act
    const confirmWords = ConfirmWords.create(words);

    // Assert
    expect<object>(confirmWords).toStrictEqual({
      keys: {
        no: '\u{1D4C3}',
        yes: '\u{1D4CE}',
      },
      no: '\u{1D4C3}o',
      yes: '\u{1D4CE}es',
    });
  });

  it.each([
    {
      condition: 'both words begin with one letter in two cases',
      words: {
        no: 'Yonder',
        yes: 'yes',
      },
    },
    {
      condition: 'the answer yes is empty',
      words: {
        no: 'no',
        yes: '',
      },
    },
    {
      condition: 'the answer no is empty',
      words: {
        no: '',
        yes: 'yes',
      },
    },
  ])('should refuse the words when $condition', ({ words }) => {
    // Act
    const refusal = catchRefusal(words);

    // Assert
    expect(refusal).toStrictEqual({
      code: 'unusable-confirm-words',
      words,
    });
  });
});
