import { referenceItem } from './read-mark.value-object';

const NEGATION = '!';
const FOLDER_END = '/';
const BRACE = /(?<!\$)\{/;

type GlobItem =
  | {
      readonly concept: string;
      readonly isNegated: boolean;
    }
  | {
      readonly glob: string;
      readonly isFolder: boolean;
      readonly isNegated: boolean;
    };

const checkIsNegated = (text: string): boolean => text.startsWith(NEGATION);

const removeNegation = (text: string): string => text.replace(/^!+/, '');

const checkIsFolder = (text: string): boolean => text.endsWith(FOLDER_END);

const GlobItem = {
  checkHasBrace: (text: string): boolean => BRACE.test(text),
  checkIsEmpty: (text: string): boolean => removeNegation(text) === '',
  checkIsFolder,
  checkIsNegated,
  read: (text: string): GlobItem => {
    const reference = referenceItem.exec(text);

    const isNegated = checkIsNegated(text);

    return reference === null
      ? {
          glob: removeNegation(text),
          isFolder: checkIsFolder(text),
          isNegated,
        }
      : {
          // Stryker disable next-line OptionalChaining,StringLiteral: a match of referenceItem always holds its id group
          concept: reference.groups?.id ?? '',
          isNegated,
        };
  },
  removeFolderEnd: (text: string): string => (checkIsFolder(text) ? text.slice(0, -1) : text),
  removeNegation,
};

export { GlobItem };
