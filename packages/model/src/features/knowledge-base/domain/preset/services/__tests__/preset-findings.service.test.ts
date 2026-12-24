import { describe, expect, it } from 'bun:test';

import {
  buildConcept,
  buildJoinedBook,
  buildReadBook,
  buildYamlFile,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { buildVocabulary } from '../../../book/value-objects/__tests__/std-book.fixtures';
import type { Reference } from '../../../contents/value-objects';
import { BookValues, RecordKind, ReferenceVia } from '../../../contents/value-objects';
import { createFinding, FindingCode, LawFamily } from '../../../finding/value-objects';
import { BookWords } from '../../../vocabulary/value-objects';
import { listPresetFindings } from '../preset-findings.service';
import {
  baseFiles,
  buildEntryFinding,
  buildRule,
  libFiles,
  requiringLib,
} from './preset-laws.fixtures';

const ENTRY_FILE = 'core/_code/presets/tool.yaml';

const own = buildReadBook('std', {
  ...baseFiles,
  'book.yaml': requiringLib,
  'core/_code/markers.yaml': buildYamlFile(`
    - id: src-file.path
      concept: src-file
      glob: ["\${parameter.folder-name}/**"]
      pos: []
      neg: []
  `),
  'core/_code/presets/tool.yaml': buildYamlFile(`
    lib/r-lib: [{ b.json: { k: "\${marker.lib/thing}" } }]
    r-a:
      - a.json:
          k: \${marker.artefact}
          l: \${marker.lib/thing}
          m: \${marker.src-file}
  `),
  'core/presets/tool.yaml': buildYamlFile('"*": [{ NOTES.txt: [shared, shared] }]'),
});

const lib = buildReadBook('lib', {
  ...libFiles,
  'core/_code/rules/r-lib.md': buildRule({
    about: undefined,
    statement: 'Keep every **thing** short.',
  }),
  'core/vocabulary.yaml': buildVocabulary({
    concepts: [
      buildConcept({
        id: 'thing',
      }),
    ],
  }),
});

const about = buildReadBook('std', {
  ...baseFiles,
  'core/_code/presets/tool.yaml': buildYamlFile(`
    r-a: [{ a.json: { k: "\${marker.src-file}", l: "\${marker.artefact}" } }]
    r-b: [{ b.json: { k: "\${marker.artefact}" } }]
  `),
  'core/_code/rules/r-b.md': buildRule({
    about: undefined,
    statement: 'Keep it short.',
  }),
});

const buildReference = (to: Reference['to']): Reference => ({
  from: {
    id: 'r-a',
    kind: RecordKind.Rule,
  },
  to,
  via: ReferenceVia.Statement,
});

describe('listPresetFindings', () => {
  it('should find what the entries break, a concept named by a reference, a genus or a term never foreign, each finding once', () => {
    // Arrange
    const { read } = buildJoinedBook(own, [
      lib,
    ]);
    const values = BookValues.create(read);

    // Act
    const found = listPresetFindings(read, {
      references: [
        buildReference({
          id: 'artefact',
          kind: RecordKind.Concept,
        }),
        buildReference({
          id: 'max-lines',
          kind: RecordKind.Parameter,
        }),
      ],
      values,
      words: BookWords.create(read, values),
    });

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildEntryFinding(FindingCode.PresetReadsForeignMarker, 'r-a', 'lib/thing', ENTRY_FILE),
        buildEntryFinding(FindingCode.JoinEmpty, 'lib/r-lib', 'lib/thing', ENTRY_FILE),
        buildEntryFinding(FindingCode.JoinEmpty, 'r-a', 'lib/thing', ENTRY_FILE),
      ],
      notes: [
        createFinding(LawFamily.Presets, FindingCode.BaseLiteralIsName, {
          detail: [
            'folder-name',
            'shared',
            'NOTES.txt:',
          ],
          subject: 'core/presets/tool.yaml',
        }),
      ],
    });
  });

  it('should find a marker of no kind its rule is about or names, a reference from or to another kind of record left out', () => {
    // Arrange
    const { read } = buildJoinedBook(about, []);
    const values = BookValues.create(read);

    // Act
    const found = listPresetFindings(read, {
      references: [
        {
          from: {
            id: 'r-b',
            kind: RecordKind.Concept,
          },
          to: {
            id: 'artefact',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Concept,
        },
        {
          ...buildReference({
            id: 'artefact',
            kind: RecordKind.Marker,
          }),
          from: {
            id: 'r-b',
            kind: RecordKind.Rule,
          },
        },
      ],
      values,
      words: BookWords.create(read, values),
    });

    // Assert
    expect(found).toStrictEqual({
      findings: [
        buildEntryFinding(FindingCode.PresetReadsForeignMarker, 'r-a', 'artefact', ENTRY_FILE),
        buildEntryFinding(FindingCode.PresetReadsForeignMarker, 'r-b', 'artefact', ENTRY_FILE),
      ],
      notes: [],
    });
  });
});
