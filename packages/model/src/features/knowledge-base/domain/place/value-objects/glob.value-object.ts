import { GlobItem } from '../../document/value-objects';

const metaCharacters = new Set(String.raw`\.^$*+?()[]{}|`);

// Why: `**/` is lazy, so the outermost instance of a path is found.
const LAZY_LEAD = '(?:|.*?/)';

const NEVER = '(?!)';

const ATOM = /^[A-Za-z0-9_-]+$/;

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

const readStep = (glob: string): GlobStep => {
  const closing = glob.indexOf('}');

  if (glob.startsWith(ANY_FOLDERS)) {
    return {
      length: ANY_FOLDERS.length,
      written: LAZY_LEAD,
    };
  }

  if (glob.startsWith(ANY_PATH)) {
    return {
      length: ANY_PATH.length,
      written: '.*?',
    };
  }

  if (glob.startsWith('{') && closing !== -1) {
    const alternatives = glob
      .slice(1, closing)
      .split(',')
      .map((alternative) => writeGlobBody(alternative));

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

// Why: each step reads the head of what is left,
// so the glob shortens on every call and the reading ends.
function writeGlobBody(glob: string): string {
  if (glob === '') {
    return '';
  }

  const step = readStep(glob);

  return `${step.written}${writeGlobBody(glob.slice(step.length))}`;
}

const MODULE_STEP = /^(?:[A-Za-z_]\w*|\*\*?)$/;
const PYTHON_FILE = /\.pyi?$/;
const anyPathEnd = `/${ANY_PATH}`;

const readModulePath = (glob: string): string | undefined => {
  if (GlobItem.checkIsFolder(glob)) {
    return GlobItem.removeFolderEnd(glob);
  }

  return glob.endsWith(anyPathEnd) ? glob.slice(0, -anyPathEnd.length) : undefined;
};

// Why: a module name has a whole name or a whole wildcard at each step
// and no root of the project's own,
// so only a glob led by `**/` whose every step is one writes as module names;
// a folder holds its own module and every one below it.
const writeGlobModules = (glob: string): readonly string[] | undefined => {
  const isFile = PYTHON_FILE.test(glob);
  const path = isFile ? glob.replace(PYTHON_FILE, '') : readModulePath(glob);
  const steps = path?.split('/');

  if (steps?.[0] !== ANY_PATH || !steps.every((step) => MODULE_STEP.test(step))) {
    return;
  }

  const module = steps.join('.');

  return isFile
    ? [
        module,
      ]
    : [
        module,
        `${module}.${ANY_PATH}`,
      ];
};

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
  getFolder,
  LAZY_LEAD,
  NEVER,
  writeGlobBody,
  writeGlobModules,
};
