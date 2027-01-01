import { requireGroup } from '../../shared/utils';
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

const readGlobItem = (text: string): GlobItem => {
  const reference = referenceItem.exec(text);

  const isNegated = checkIsNegated(text);

  return reference === null
    ? {
        glob: removeNegation(text),
        isFolder: checkIsFolder(text),
        isNegated,
      }
    : {
        concept: requireGroup(reference, 'id'),
        isNegated,
      };
};

const listGlobConcepts = (globs: readonly string[]): readonly string[] =>
  globs.map(readGlobItem).flatMap((globItem) =>
    'concept' in globItem
      ? [
          globItem.concept,
        ]
      : [],
  );

const GlobItem = {
  checkHasBrace: (text: string): boolean => BRACE.test(text),
  checkIsEmpty: (text: string): boolean => removeNegation(text) === '',
  checkIsFolder,
  checkIsNegated,
  listConcepts: listGlobConcepts,
  read: readGlobItem,
  removeFolderEnd: (text: string): string => (checkIsFolder(text) ? text.slice(0, -1) : text),
  removeNegation,
  writeWhole: (text: string): string => (checkIsFolder(text) ? `${text}**` : text),
};

export { GlobItem };
