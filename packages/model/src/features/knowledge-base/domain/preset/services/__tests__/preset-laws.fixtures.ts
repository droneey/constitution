import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  buildChapterFile,
  buildConcept,
  buildJoinedBook,
  buildMap,
  buildReadBook,
  buildRuleFile,
  emptyVocabulary,
} from '../../../book/value-objects/__tests__/read-book.fixtures';
import { BookValues, PresetBook } from '../../../contents/value-objects';
import type { YamlMap, YamlValue } from '../../../document/value-objects';
import { writeVariable } from '../../../document/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import type { PresetBase, PresetEntry } from '../../value-objects';

interface RuleOf {
  readonly about: string | undefined;
  readonly statement: string;
  readonly with: readonly string[];
}

const buildRule = (rule: RuleOf): FileOf =>
  buildRuleFile({
    front: {
      about: buildMap({
        concept: rule.about,
        role: 'code',
      }),
      'fact-type': 'code-does-thing',
      level: 'must',
      tightens: undefined,
      with: [
        ...rule.with,
      ],
    },
    statement: rule.statement,
    why: 'It holds.',
  });

interface GlobMarkerOf {
  readonly concept: string;
  readonly globs: readonly string[];
  readonly id: string;
  readonly negatives: readonly string[];
  readonly positives: readonly string[];
}

const buildGlobMarker = (marker: GlobMarkerOf): YamlValue =>
  buildMap({
    concept: marker.concept,
    glob: [
      ...marker.globs,
    ],
    id: marker.id,
    neg: [
      ...marker.negatives,
    ],
    pos: [
      ...marker.positives,
    ],
  });

const buildChapter = (requires: readonly string[]): FileOf =>
  buildChapterFile({
    requires,
  });

const emptyVocabularyFile: FileOf = {
  yaml: emptyVocabulary,
};

const noMarkers: FileOf = {
  yaml: [],
};

const baseFiles: BookFilesOf = {
  'book.yaml': {
    yaml: buildMap({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [
      buildGlobMarker({
        concept: 'src-file',
        globs: [
          'src/**',
        ],
        id: 'src-file.path',
        negatives: [],
        positives: [],
      }),
    ],
  },
  'core/_code/rules/r-a.md': buildRule({
    about: 'code',
    statement: `Keep a function under \`${writeVariable('parameter.max-lines')}\` lines.`,
    with: [],
  }),
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': buildChapter([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': {
    yaml: buildMap({
      concepts: [
        buildConcept({
          id: 'artefact',
        }),
        buildConcept({
          id: 'code',
          kindOf: 'artefact',
        }),
        buildConcept({
          id: 'src-file',
          kindOf: 'code',
        }),
      ],
      'fact-types': [],
      parameters: [
        buildMap({
          default: 100,
          id: 'max-lines',
          tighten: 'lower',
          type: 'number',
        }),
        buildMap({
          default: [
            'ka',
            'kb',
          ],
          id: 'keep-list',
          tighten: 'subset',
          type: 'list',
        }),
        buildMap({
          default: 'shared',
          id: 'folder-name',
          tighten: undefined,
          type: 'text',
        }),
      ],
    }),
  },
  'implementations/@ruff/chapter.yaml': buildChapter([
    'python',
  ]),
  'implementations/@ruff/markers.yaml': noMarkers,
  'implementations/@ruff/vocabulary.yaml': emptyVocabularyFile,
  'languages/@python/chapter.yaml': buildChapter([]),
  'languages/@python/markers.yaml': noMarkers,
  'languages/@python/vocabulary.yaml': emptyVocabularyFile,
  'languages/@toml/chapter.yaml': buildChapter([]),
  'languages/@toml/markers.yaml': noMarkers,
  'languages/@toml/vocabulary.yaml': emptyVocabularyFile,
};

const buildPresetBook = (files: BookFilesOf): PresetBook => {
  const read = buildReadBook('std', {
    ...baseFiles,
    ...files,
  });

  return PresetBook.create(read, BookValues.create(read));
};

const buildJoinedPresetBook = (
  files: BookFilesOf,
  library: Readonly<Record<string, BookFilesOf>>,
): PresetBook => {
  const { read } = buildJoinedBook(
    buildReadBook('std', {
      ...baseFiles,
      ...files,
    }),
    Object.entries(library).map(([name, books]) => buildReadBook(name, books)),
  );

  return PresetBook.create(read, BookValues.create(read));
};

interface EntryOf {
  readonly chapter: string;
  readonly files: YamlMap;
  readonly rule: string;
  readonly slice: string | undefined;
  readonly with: readonly string[];
}

const writePresetFile = (chapter: string, slice: string | undefined): string =>
  [
    chapter,
    ...(slice === undefined
      ? []
      : [
          slice,
        ]),
    'presets',
    'tool.yaml',
  ].join('/');

const buildEntry = (entry: EntryOf): PresetEntry => ({
  file: `${writePresetFile(entry.chapter, entry.slice)}#${entry.rule}`,
  files: entry.files,
  isWhole: false,
  place: {
    chapter: ChapterId.create(entry.chapter),
    slice: entry.slice,
  },
  presetFile: writePresetFile(entry.chapter, entry.slice),
  rule: entry.rule,
  tool: entry.chapter,
  with: entry.with,
});

interface BaseOf {
  readonly chapter: string;
  readonly files: YamlMap;
  readonly hasWhole: boolean;
  readonly slice: string | undefined;
  readonly with: readonly string[];
}

const buildBase = (base: BaseOf): PresetBase => ({
  file: `${writePresetFile(base.chapter, base.slice)}#${base.with.join('+')}`,
  files: base.files,
  hasWhole: base.hasWhole,
  place: {
    chapter: ChapterId.create(base.chapter),
    slice: base.slice,
  },
  presetFile: writePresetFile(base.chapter, base.slice),
  tool: base.chapter,
  with: base.with,
});

export {
  baseFiles,
  buildBase,
  buildChapter,
  buildEntry,
  buildGlobMarker,
  buildJoinedPresetBook,
  buildPresetBook,
  buildRule,
  emptyVocabularyFile,
  noMarkers,
};
