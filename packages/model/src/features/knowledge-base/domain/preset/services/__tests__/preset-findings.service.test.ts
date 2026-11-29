import { describe, expect, it } from 'bun:test';

import {
  conceptOf,
  mapOf,
  readBookOf,
  readJoinedBookOf,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues, RecordKind, ReferenceVia } from '../../../contents/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { FindingCode, LawFamily } from '../../../finding/value-objects';
import { BookWords } from '../../../vocabulary/value-objects';
import { markerOf } from '../../value-objects/__tests__/preset-settings.fixtures';
import { listPresetFindings } from '../preset-findings.service';
import {
  baseFiles,
  chapterOf,
  emptyVocabularyFile,
  globMarkerOf,
  noMarkers,
  ruleOf,
} from './preset-laws.fixtures';

const ENTRY_FILE = 'core/_code/presets/tool.yaml';

const own = readBookOf('std', {
  ...baseFiles,
  'book.yaml': {
    yaml: mapOf({
      id: 'std',
      requires: [
        'lib/_code',
      ],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [
      globMarkerOf({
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
    yaml: mapOf({
      'lib/r-lib': [
        mapOf({
          'b.json': mapOf({
            k: markerOf('lib/thing'),
          }),
        }),
      ],
      'r-a': [
        mapOf({
          'a.json': mapOf({
            k: markerOf('artefact'),
            l: markerOf('lib/thing'),
            m: markerOf('src-file'),
          }),
        }),
      ],
    }),
  },
  'core/presets/tool.yaml': {
    yaml: mapOf({
      '*': [
        mapOf({
          'NOTES.txt': [
            'shared',
            'shared',
          ],
        }),
      ],
    }),
  },
});

const lib = readBookOf('lib', {
  'book.yaml': {
    yaml: mapOf({
      id: 'lib',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': noMarkers,
  'core/_code/rules/r-lib.md': ruleOf({
    about: undefined,
    statement: 'Keep every **thing** short.',
    with: [],
  }),
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': chapterOf([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'thing',
        }),
      ],
      'fact-types': [],
      parameters: [],
    }),
  },
});

const about = readBookOf('std', {
  ...baseFiles,
  'core/_code/presets/tool.yaml': {
    yaml: mapOf({
      'r-a': [
        mapOf({
          'a.json': mapOf({
            k: markerOf('src-file'),
            l: markerOf('artefact'),
          }),
        }),
      ],
      'r-b': [
        mapOf({
          'b.json': mapOf({
            k: markerOf('artefact'),
          }),
        }),
      ],
    }),
  },
  'core/_code/rules/r-b.md': ruleOf({
    about: undefined,
    statement: 'Keep it short.',
    with: [],
  }),
});

describe('listPresetFindings', () => {
  it('should find what the entries break, a concept named by a reference, a genus or a term never foreign, each finding once', () => {
    // Arrange
    const { read } = readJoinedBookOf(own, [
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
    const { read } = readJoinedBookOf(about, []);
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
