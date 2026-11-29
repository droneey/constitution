import type { BookFilesOf, FileOf } from '../../../book/value-objects/__tests__/read-book.fixtures';
import {
  chapterFileOf,
  conceptOf,
  emptyVocabulary,
  mapOf,
  readBookOf,
  readJoinedBookOf,
  ruleFileOf,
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

const ruleOf = (rule: RuleOf): FileOf =>
  ruleFileOf({
    front: {
      about: mapOf({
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

const globMarkerOf = (marker: GlobMarkerOf): YamlValue =>
  mapOf({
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

const chapterOf = (requires: readonly string[]): FileOf =>
  chapterFileOf({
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
    yaml: mapOf({
      id: 'std',
      requires: [],
    }),
  },
  'core/_code/markers.yaml': {
    yaml: [
      globMarkerOf({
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
  'core/_code/rules/r-a.md': ruleOf({
    about: 'code',
    statement: `Keep a function under ${writeVariable('parameter.max-lines')} lines.`,
    with: [],
  }),
  'core/_code/vocabulary.yaml': emptyVocabularyFile,
  'core/chapter.yaml': chapterOf([]),
  'core/markers.yaml': noMarkers,
  'core/vocabulary.yaml': {
    yaml: mapOf({
      concepts: [
        conceptOf({
          id: 'artefact',
        }),
        conceptOf({
          id: 'code',
          kindOf: 'artefact',
        }),
        conceptOf({
          id: 'src-file',
          kindOf: 'code',
        }),
      ],
      'fact-types': [],
      parameters: [
        mapOf({
          default: 100,
          id: 'max-lines',
          tighten: 'lower',
          type: 'number',
        }),
        mapOf({
          default: [
            'ka',
            'kb',
          ],
          id: 'keep-list',
          tighten: 'subset',
          type: 'list',
        }),
        mapOf({
          default: 'shared',
          id: 'folder-name',
          tighten: undefined,
          type: 'text',
        }),
      ],
    }),
  },
  'implementations/@ruff/chapter.yaml': chapterOf([
    'python',
  ]),
  'implementations/@ruff/markers.yaml': noMarkers,
  'implementations/@ruff/vocabulary.yaml': emptyVocabularyFile,
  'languages/@python/chapter.yaml': chapterOf([]),
  'languages/@python/markers.yaml': noMarkers,
  'languages/@python/vocabulary.yaml': emptyVocabularyFile,
  'languages/@toml/chapter.yaml': chapterOf([]),
  'languages/@toml/markers.yaml': noMarkers,
  'languages/@toml/vocabulary.yaml': emptyVocabularyFile,
};

const presetBookOf = (files: BookFilesOf): PresetBook => {
  const read = readBookOf('std', {
    ...baseFiles,
    ...files,
  });

  return PresetBook.create(read, BookValues.create(read));
};

const joinedPresetBookOf = (
  files: BookFilesOf,
  library: Readonly<Record<string, BookFilesOf>>,
): PresetBook => {
  const { read } = readJoinedBookOf(
    readBookOf('std', {
      ...baseFiles,
      ...files,
    }),
    Object.entries(library).map(([name, books]) => readBookOf(name, books)),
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

const entryOf = (entry: EntryOf): PresetEntry => ({
  file: `${writePresetFile(entry.chapter, entry.slice)}#${entry.rule}`,
  files: entry.files,
  isWhole: false,
  place: {
    chapter: ChapterId.of(entry.chapter),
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

const baseOf = (base: BaseOf): PresetBase => ({
  file: `${writePresetFile(base.chapter, base.slice)}#${base.with.join('+')}`,
  files: base.files,
  hasWhole: base.hasWhole,
  place: {
    chapter: ChapterId.of(base.chapter),
    slice: base.slice,
  },
  presetFile: writePresetFile(base.chapter, base.slice),
  tool: base.chapter,
  with: base.with,
});

export {
  baseFiles,
  baseOf,
  chapterOf,
  emptyVocabularyFile,
  entryOf,
  globMarkerOf,
  joinedPresetBookOf,
  noMarkers,
  presetBookOf,
  ruleOf,
};
