import type { Brand } from '../../../../shared';
import { UnusableConfirmWordsError } from '../errors';
import type { ConfirmKeys, ConfirmWordsInput } from '../types';

/**
 * The two answers of a `Confirm` in the run's language. Each is shown as given and answers to its
 * first letter, its key, typed in either case.
 */
type ConfirmWords = Brand<
  ConfirmWordsInput & {
    readonly keys: ConfirmKeys;
  },
  'ConfirmWords'
>;

// Why: the first code point, so a letter beyond the basic plane stays whole.
const readKey = (word: string): string | undefined => Array.from(word)[0]?.toLowerCase();

const createUsableKeys = (words: ConfirmWordsInput): ConfirmKeys | undefined => {
  const yes = readKey(words.yes);
  const no = readKey(words.no);

  return yes === undefined || no === undefined || yes === no
    ? undefined
    : {
        no,
        yes,
      };
};

const checkHasKeys = (
  words: ConfirmWordsInput & {
    readonly keys: ConfirmKeys | undefined;
  },
): words is ConfirmWords => words.keys !== undefined;

/** @throws {UnusableConfirmWordsError} When a word is empty or both begin with the same letter. */
const create = (input: ConfirmWordsInput): ConfirmWords => {
  const words = {
    ...input,
    keys: createUsableKeys(input),
  };

  if (!checkHasKeys(words)) {
    throw new UnusableConfirmWordsError(input);
  }

  return words;
};

const ConfirmWords = {
  create,
} as const;

export { ConfirmWords };
