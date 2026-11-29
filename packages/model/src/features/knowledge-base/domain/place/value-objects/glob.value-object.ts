import { GlobItem } from '../../document/value-objects';

const metaCharacters = new Set(String.raw`\.^$*+?()[]{}|`);

// Why: `**/` is lazy for the outermost instance and greedy for the nearest, so each end of a path is found.
const LAZY_LEAD = '(?:|.*?/)';
const GREEDY_LEAD = '(?:.*/|)';

const NEVER = '(?!)';

const ATOM = /^[A-Za-z0-9_-]+$/;

enum Lead {
  Greedy = 'greedy',
  Lazy = 'lazy',
}

const ANY_FOLDERS = '**/';
const ANY_PATH = '**';

const writeCharacter = (character: string): string => {
  if (character === '*') {
    return '[^/]*';
  }

  if (character === '?') {
    return '[^/]';
  }

  return metaCharacters.has(character) ? `\\${character}` : character;
};

interface GlobStep {
  readonly length: number;
  readonly written: string;
}

const readStep = (glob: string, lead: Lead): GlobStep => {
  const closing = glob.indexOf('}');

  if (glob.startsWith(ANY_FOLDERS)) {
    return {
      length: ANY_FOLDERS.length,
      written: lead === Lead.Greedy ? GREEDY_LEAD : LAZY_LEAD,
    };
  }

  if (glob.startsWith(ANY_PATH)) {
    return {
      length: ANY_PATH.length,
      written: lead === Lead.Greedy ? '.*' : '.*?',
    };
  }

  if (glob.startsWith('{') && closing !== -1) {
    const alternatives = glob
      .slice(1, closing)
      .split(',')
      .map((alternative) => writeGlobBody(alternative, lead));

    return {
      length: closing + 1,
      written: `(?:${alternatives.join('|')})`,
    };
  }

  return {
    length: 1,
    written: writeCharacter(glob.charAt(0)),
  };
};

// Why: each step reads the head of what is left, so the glob shortens on every call and the reading ends.
function writeGlobBody(glob: string, lead = Lead.Lazy): string {
  if (glob === '') {
    return '';
  }

  const step = readStep(glob, lead);

  return `${step.written}${writeGlobBody(glob.slice(step.length), lead)}`;
}

const createGlobRegex = (glob: string): RegExp =>
  new RegExp(`^(?:${writeGlobBody(GlobItem.removeFolderEnd(glob))})$`);

const checkIsLedTail = (glob: string): boolean =>
  glob.startsWith(ANY_FOLDERS) && !glob.slice(ANY_FOLDERS.length).includes(ANY_PATH);

const getFolder = (path: string): string | undefined => {
  // Stryker disable next-line StringLiteral: any end but a slash leaves the last slash where it is
  const trimmed = path.replace(/\/+$/, '');
  const cut = trimmed.lastIndexOf('/');

  return cut === -1 ? undefined : `${trimmed.slice(0, cut)}/`;
};

export {
  ANY_FOLDERS,
  ATOM,
  checkIsLedTail,
  createGlobRegex,
  GREEDY_LEAD,
  getFolder,
  LAZY_LEAD,
  Lead,
  NEVER,
  writeGlobBody,
};
