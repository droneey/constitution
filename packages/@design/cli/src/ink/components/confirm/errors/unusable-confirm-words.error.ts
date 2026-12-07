import type { ConfirmWordsInput } from '../types';

// Stryker disable next-line StringLiteral: no caller branches on the code yet, so no behaviour tells a changed one apart
const UNUSABLE_CONFIRM_WORDS = 'unusable-confirm-words';

/**
 * Thrown by `ConfirmWords.create` when the words give no two keys: one is empty, or both begin with
 * the same letter. `words` holds them as they were given.
 */
class UnusableConfirmWordsError extends Error {
  public readonly code = UNUSABLE_CONFIRM_WORDS;
  public readonly words: ConfirmWordsInput;

  public constructor(words: ConfirmWordsInput) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    super(`${UNUSABLE_CONFIRM_WORDS}: ${words.yes}, ${words.no}`);
    this.words = words;
  }
}

export { UnusableConfirmWordsError };
