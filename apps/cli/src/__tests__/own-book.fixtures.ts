import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const OWN_BOOK = '.droneey/constitution/books/acme/';

const NOTHING = 'concepts: []\nfact-types: []\nparameters: []\n';

// Why: the book finds one element of a page by its syntax,
// in a grammar a test brings it.
const buildOwnBook = (sample = '<main></main>'): Readonly<Record<string, string>> => ({
  'constitution.yaml': 'books: [acme:code]\nchapters: []\nexclude: []\noverrides: []\n',
  [`${OWN_BOOK}book.yaml`]: 'id: acme\nrequires: []\n',
  [`${OWN_BOOK}core/chapter.yaml`]: 'requires: []\nsets: {}\n',
  [`${OWN_BOOK}core/markers.yaml`]: '[]\n',
  [`${OWN_BOOK}core/vocabulary.yaml`]: NOTHING,
  [`${OWN_BOOK}core/_code/markers.yaml`]: `
- id: page.element
  concept: page
  host: ~
  tree-sitter: {grammars: [markup], query: (element)}
  pos: ['${sample}']
  neg: ['plain words']
`,
  [`${OWN_BOOK}core/_code/rules/page-has-text.md`]: `---
level: must
fact-type: page-has-text
about:
  role: page
  concept: page
with: []
tightens: null
---

Every **page** has a **text**.

## Why

A page with nothing on it tells its reader nothing.

## Examples

\`\`\`text title="Prefer"
<main>A text</main>
\`\`\`
`,
  [`${OWN_BOOK}core/_code/vocabulary.yaml`]: `
concepts:
  - {id: page, preferred: page, admitted: [], kind-of: ~, part-of: [], with: [], definition: "A **page** is what a browser shows."}
  - {id: text, preferred: text, admitted: [], kind-of: ~, part-of: [], with: [], definition: "A **text** is what a reader reads."}
fact-types:
  - {id: page-has-text, reading: <page> has <text>, roles: [{id: page, concept: page}, {id: text, concept: text}], with: []}
parameters: []
`,
});

const grammarPath = `${OWN_BOOK}grammars/markup.wasm`;

const bringGrammar = (project: string): void => {
  mkdirSync(dirname(join(project, grammarPath)), {
    recursive: true,
  });
  cpSync(
    Bun.resolveSync('@droneey/constitution-book-standard/grammars/html.wasm', import.meta.dir),
    join(project, grammarPath),
  );
};

export { bringGrammar, buildOwnBook, grammarPath, OWN_BOOK };
