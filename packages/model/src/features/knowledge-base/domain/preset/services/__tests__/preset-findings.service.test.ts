import { describe, expect, it } from 'bun:test';

import {
  buildConcept,
  buildJoinedBook,
  buildMap,
  buildReadBook,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues, RecordKind, ReferenceVia } from '../../../contents/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { BookWords } from '../../../vocabulary/value-objects';
import { buildMarker } from '../../value-objects/__tests__/preset-settings.fixtures';
import { listPresetFindings } from '../preset-findings.service';
import {
  baseFiles,
  buildChapter,
  buildGlobMarker,
  buildRule,
  emptyVocabularyFile,
  noMarkers,
} from './preset-laws.fixtures';

const ENTRY_FILE = 'core/_code/presets/tool.yaml';

const own = buildReadBook('std', {
  ...baseFiles,
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [
        'lib:code',
      ],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [
      buildGlobMarker({
        concept: 'src-file',
        globs: [
          `${writeVariable('parameter.folder-name')}/**`,
        ],
        id: 'src-file.path',
        negatives: [],
        positives: [],
      }),
    ],
  },
  'core/_code/presets/tool.yaml': {
    yaml: buildMap({
      'lib/r-lib': [
        buildMap({
          'b.json': buildMap({
            k: buildMarker('lib/thing'),
          }),
        }),
      ],
      'r-a': [
        buildMap({
          'a.json': buildMap({
            k: buildMarker('artefact'),
            l: buildMarker('lib/thing'),
            m: buildMarker('src-file'),
          }),
        }),
      ],
    }),
  },
  'core/presets/tool.yaml': {
    yaml: buildMap({
      '*': [
        buildMap({
          'NOTES.txt': [
            'shared',
            'shared',
          ],
        }),
      ],
    }),
  },
});

const lib = buildReadBook('lib', {
  'book.yaml': {
    yaml: buildMap({
      id: 'lib',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': noMarkers,
  'core/_code/rules/r-lib.md': buildRule({
    about: undefined,
    statement: 'Keep every **thing** short.',
    with: [],
  }),
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': buildChapter([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': {
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'thing',
        }),
      ],
      'fact-types': [],
      parameters: [],
    }),
  },
});

const about = buildReadBook('std', {
  ...baseFiles,
  'core/_code/presets/tool.yaml': {
    yaml: buildMap({
      'r-a': [
        buildMap({
          'a.json': buildMap({
            k: buildMarker('src-file'),
            l: buildMarker('artefact'),
          }),
        }),
      ],
      'r-b': [
        buildMap({
          'b.json': buildMap({
            k: buildMarker('artefact'),
          }),
        }),
      ],
    }),
  },
  'core/_code/rules/r-b.md': buildRule({
    about: undefined,
    statement: 'Keep it short.',
    with: [],
  }),
});

describe('listPresetFindings', () => {
  it('should find what the entries break, a concept named by a reference, a genus or a term never foreign, each finding once', () => {
    // Arrange
    const { read } = buildJoinedBook(own, [
      lib,
    ]);
    const values = BookValues.create(read);
    const words = BookWords.create(read, values);

    // Act
    const found = listPresetFindings(read, {
      references: [
        {
          from: {
            id: 'r-a',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'artefact',
            kind: RecordKind.Concept,
          },
          via: ReferenceVia.Statement,
        },
        {
          from: {
            id: 'r-a',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'max-lines',
            kind: RecordKind.Parameter,
          },
          via: ReferenceVia.Statement,
        },
      ],
      values,
      words,
    });

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.PresetReadsForeignMarker,
          detail: [
            'lib/thing',
            ENTRY_FILE,
          ],
          family: LawFamily.PresetEntries,
          subject: 'r-a',
        },
        {
          code: FindingCode.JoinEmpty,
          detail: [
            'lib/thing',
            ENTRY_FILE,
          ],
          family: LawFamily.PresetEntries,
          subject: 'lib/r-lib',
        },
        {
          code: FindingCode.JoinEmpty,
          detail: [
            'lib/thing',
            ENTRY_FILE,
          ],
          family: LawFamily.PresetEntries,
          subject: 'r-a',
        },
      ],
      notes: [
        {
          code: FindingCode.BaseLiteralIsName,
          detail: [
            'folder-name',
            'shared',
            'NOTES.txt:',
          ],
          family: LawFamily.Presets,
          subject: 'core/presets/tool.yaml',
        },
      ],
    });
  });

  it('should find a marker of no kind its rule is about or names, a reference from or to another kind of record left out', () => {
    // Arrange
    const { read } = buildJoinedBook(about, []);
    const values = BookValues.create(read);
    const words = BookWords.create(read, values);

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
          from: {
            id: 'r-b',
            kind: RecordKind.Rule,
          },
          to: {
            id: 'artefact',
            kind: RecordKind.Marker,
          },
          via: ReferenceVia.Statement,
        },
      ],
      values,
      words,
    });

    // Assert
    expect(found).toStrictEqual({
      findings: [
        {
          code: FindingCode.PresetReadsForeignMarker,
          detail: [
            'artefact',
            ENTRY_FILE,
          ],
          family: LawFamily.PresetEntries,
          subject: 'r-a',
        },
        {
          code: FindingCode.PresetReadsForeignMarker,
          detail: [
            'artefact',
            ENTRY_FILE,
          ],
          family: LawFamily.PresetEntries,
          subject: 'r-b',
        },
      ],
      notes: [],
    });
  });
});
