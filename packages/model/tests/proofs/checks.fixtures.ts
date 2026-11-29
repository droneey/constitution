import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Finding } from '@droneey/constitution-model';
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

const loadGrammar = (pkg: string, name: string): Uint8Array =>
  new Uint8Array(readFileSync(join('node_modules', pkg, `tree-sitter-${name}.wasm`)));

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

// Why: the proofs run in one process and several read the same book's check, the standard's taking seconds, so each
// folder's is read once.
const bookReports = new Map<string, Reports>();

const declarationReports = new Map<string, Reports>();

const readBookReports = (folder: string): Reports => {
  const known =
    bookReports.get(folder) ??
    checkBook({
      book: readFiles(folder),
      library: readLibrary(folder),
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
      library: declarationLibrary,
    });

  declarationReports.set(name, known);

  return known;
};

export { readBookReports, readDeclarationReports, syntaxTrees };
