import type { BookFiles } from '@droneey/constitution-model';

// Why: a small book of every kind of record the pages show, which the model reads with no finding.
const createRule = (front: string, statement: string): string =>
  `---\n${front}---\n\n${statement}\n\n## Why\n\nIt reads better.\n\n## Examples\n\n\`\`\`pseudo title="Prefer"\nlet x = 1\n\`\`\`\n`;
const createAbout = (concept: string, tightens = 'null'): string =>
  `level: must\nfact-type: code-does-thing\nabout:\n  role: code\n  concept: ${concept}\nwith: []\ntightens: ${tightens}\n`;
const files: Readonly<Record<string, string>> = {
  'book.yaml': 'id: std\nrequires: []\n',
  'core/chapter.yaml': 'requires: []\nsets: {}\n',
  'core/markers.yaml': '[]\n',
  'core/vocabulary.yaml': [
    'concepts:',
    '- id: artefact',
    '  preferred: repository artefact',
    '  admitted: []',
    '  kind-of: null',
    '  part-of: []',
    '  with: []',
    '  definition: An **artefact** is what lies in the repository.',
    '- id: code',
    '  preferred: code',
    '  admitted: [source, program text]',
    '  kind-of: artefact',
    '  part-of: []',
    '  with: []',
    '  definition: "**Code** is an artefact written for a machine."',
    'fact-types:',
    '- id: code-does-thing',
    '  reading: <code> does a thing',
    '  roles:',
    '  - id: code',
    '    concept: code',
    '  with: []',
    'parameters:',
    '- id: max-lines',
    '  type: number',
    '  default: 100',
    '  tighten: lower',
    '',
  ].join('\n'),
  'core/_code/markers.yaml': '[]\n',
  'core/_code/vocabulary.yaml':
    'concepts:\n- id: function\n  preferred: function\n  admitted: []\n  kind-of: code\n  part-of: []\n  with: []\n  definition: A **function** is code that takes inputs.\nfact-types: []\nparameters: []\n',
  'core/_code/rules/function-kept-short.md': createRule(
    createAbout('function'),
    `Every **function** holds at most \`\${parameter.max-lines}\` lines, as \`max \${parameter.max-lines}\` says. Exempt: **code** written by a machine.`,
  ),
  'core/_code/rules/function-documented.md': createRule(
    createAbout('function'),
    'Every **function** is documented.',
  ),
  'core/_code/presets/check.yaml':
    'function-kept-short:\n- with: []\n  check.json: !json\n    max: 100\n',
  'core/_code/presets/lint.yaml':
    'function-kept-short:\n- with: []\n  lint.json: !json\n    max: 100\n',
  'core/_workflow/markers.yaml': '[]\n',
  'core/_workflow/vocabulary.yaml': 'concepts: []\nfact-types: []\nparameters: []\n',
  'core/_workflow/rules/code-reviewed.md': createRule(
    createAbout('code'),
    'All **code** is reviewed.',
  ),
  'capabilities/@data/chapter.yaml': 'requires: []\nsets: {}\n',
  'capabilities/@data/markers.yaml': '[]\n',
  'capabilities/@data/vocabulary.yaml':
    'concepts:\n- id: record\n  preferred: record\n  admitted: []\n  kind-of: null\n  part-of: []\n  with: []\n  definition: A **record** is data kept.\nfact-types: []\nparameters: []\n',
  'capabilities/@cache/chapter.yaml': 'requires: []\nsets: {}\n',
  'capabilities/@cache/markers.yaml': '[]\n',
  'capabilities/@cache/vocabulary.yaml': 'concepts: []\nfact-types: []\nparameters: []\n',
  'capabilities/@data/@kv/chapter.yaml': 'requires: []\nsets: {}\n',
  'capabilities/@data/@kv/markers.yaml': '[]\n',
  'capabilities/@data/@kv/vocabulary.yaml': 'concepts: []\nfact-types: []\nparameters: []\n',
  'capabilities/@data/@sql/chapter.yaml': 'requires: [data, cache]\nsets: {}\n',
  'capabilities/@data/@sql/markers.yaml': '[]\n',
  'capabilities/@data/@sql/vocabulary.yaml': 'concepts: []\nfact-types: []\nparameters: []\n',
  'capabilities/@data/@sql/_code/markers.yaml': '[]\n',
  'capabilities/@data/@sql/_code/vocabulary.yaml':
    'concepts:\n- id: query\n  preferred: query\n  admitted: []\n  kind-of: function\n  part-of: []\n  with: []\n  definition: A **query** is a function that reads records.\nfact-types: []\nparameters: []\n',
  'capabilities/@data/@sql/_workflow/markers.yaml': '[]\n',
  'capabilities/@data/@sql/_workflow/vocabulary.yaml':
    'concepts: []\nfact-types: []\nparameters: []\n',
  'capabilities/@data/@sql/_workflow/rules/query-reviewed.md': createRule(
    createAbout('function'),
    'Every **function** that queries is reviewed.',
  ),
  'capabilities/@data/@sql/_code/rules/query-short.md': createRule(
    createAbout('function', 'function-kept-short'),
    'Every **function** that queries a **record** is short.',
  ),
};

export const bookFilesFixture: BookFiles = {
  files: Object.entries(files).map(([path, text]) => ({
    path,
    text,
  })),
  name: 'standard-folder',
};

export const createBookFolderFixture = (folder: string): Readonly<Record<string, string>> =>
  Object.fromEntries(
    Object.entries(files).map(([path, text]) => [
      `${folder}/${path}`,
      text,
    ]),
  );
