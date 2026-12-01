import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { BookFiles, Finding } from '@droneey/constitution-model';
import {
  createCheckBook,
  createCheckDeclaration,
  createSyntaxTrees,
  createYamlReader,
} from '@droneey/constitution-model';

import { FIXTURES } from './acceptance.fixtures';
import { declarationsFolder, readFiles, readLibrary } from './book-files.fixtures';

interface Reports {
  readonly findings: readonly Finding[];
  readonly notes: readonly Finding[];
}

const loadGrammar = (packageName: string, name: string): Uint8Array =>
  new Uint8Array(readFileSync(join('node_modules', packageName, `tree-sitter-${name}.wasm`)));

const syntaxTrees = await createSyntaxTrees(
  new Map([
    [
      'typescript',
      loadGrammar('tree-sitter-typescript', 'typescript'),
    ],
    [
      'tsx',
      loadGrammar('tree-sitter-typescript', 'tsx'),
    ],
    [
      'css',
      loadGrammar('tree-sitter-css', 'css'),
    ],
    [
      'bash',
      loadGrammar('tree-sitter-bash', 'bash'),
    ],
    [
      'python',
      loadGrammar('tree-sitter-python', 'python'),
    ],
    [
      'html',
      loadGrammar('tree-sitter-html', 'html'),
    ],
  ]),
);

const yamlReader = createYamlReader();

const checkBook = createCheckBook({
  syntaxTrees,
  yamlReader,
});

const checkDeclaration = createCheckDeclaration({
  yamlReader,
});

const declarationLibrary = readLibrary(join(FIXTURES, 'declarations'));

const INSTALLED = 'installed';

// Why: a declaration names a book by the path it was installed at, so each book under a fixture declaration's own
// `installed/` joins its library, named by that path.
const readInstalled = (name: string): readonly BookFiles[] => {
  const folder = join(declarationsFolder, name, INSTALLED);

  return existsSync(folder)
    ? readdirSync(folder).map((book) => ({
        ...readFiles(join(folder, book)),
        name: `./${INSTALLED}/${book}`,
      }))
    : [];
};

// Why: the proofs run in one process and several read the same book's check, the standard's taking seconds, so each
// folder's is read once.
const bookReports = new Map<string, Reports>();

const declarationReports = new Map<string, Reports>();

// Why: a book is checked with the books beside it, or, for one that lies apart from the books it requires, with those.
const readBookReports = (folder: string, required?: readonly string[]): Reports => {
  const known =
    bookReports.get(folder) ??
    checkBook({
      book: readFiles(folder),
      library: required === undefined ? readLibrary(folder) : required.map(readFiles),
    });

  bookReports.set(folder, known);

  return known;
};

const readDeclarationReports = (name: string): Reports => {
  const known =
    declarationReports.get(name) ??
    checkDeclaration({
      declaration: {
        name,
        text: readFileSync(join(declarationsFolder, name, 'constitution.yaml'), 'utf8'),
      },
      library: [
        ...declarationLibrary,
        ...readInstalled(name),
      ],
    });

  declarationReports.set(name, known);

  return known;
};

export { readBookReports, readDeclarationReports, syntaxTrees };
