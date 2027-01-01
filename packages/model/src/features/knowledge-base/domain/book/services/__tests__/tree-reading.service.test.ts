import { describe, expect, it } from 'bun:test';

import { Layer } from '../../../chapter/value-objects';
import type { Finding } from '../../../finding/value-objects';
import { FindingCode, FindingReason, LawFamily } from '../../../finding/value-objects';
import {
  listOfCode,
  prepareFinding,
} from '../../../finding/value-objects/__tests__/finding.fixtures';
import { Place } from '../../../record/value-objects';
import { ChapterId } from '../../../shelf/value-objects';
import { readBookTree } from '../tree-reading.service';

// Why: the paths come out of name order,
// so the tree is read in name order whatever order its paths come in.
const wellLaidPaths: readonly string[] = [
  'languages/@python/chapter.yaml',
  'languages/@python/vocabulary.yaml',
  'languages/@python/markers.yaml',
  'languages/@python/@django/chapter.yaml',
  'languages/@python/@django/vocabulary.yaml',
  'languages/@python/@django/markers.yaml',
  'book.yaml',
  '.git/config',
  'core/.DS_Store',
  'core/chapter.yaml',
  'core/vocabulary.yaml',
  'core/markers.yaml',
  'core/presets/nested/b.yaml',
  'core/presets/a.yaml',
  'core/_code/vocabulary.yaml',
  'core/_code/markers.yaml',
  'core/_code/rules/keep-it.md',
  'core/_code/presets/strict.yaml',
  'docs/notes.md',
];

const misplacedPaths: readonly string[] = [
  'core/vocabulary.yaml',
  'core/notes.txt',
  'core/_code/vocabulary.yaml',
  'core/_code/extra.txt',
  'core/_code/other/x.md',
  'core/_code/rules/notes.txt',
  'core/_code/rules/deep/x.md',
  'core/@inner/chapter.yaml',
  'core/rules/x.md',
  'core/misc/x.md',
  'languages/README.md',
  'languages/extras/notes.md',
  'languages/@/x.md',
  'languages/@python/chapter.yaml',
  'languages/@python/vocabulary.yaml',
  'languages/@python/markers.yaml',
  'languages/@python/@/x.md',
  'platforms/@python/chapter.yaml',
  'manual/@x/chapter.yaml',
  'langauges/chapter.yaml',
  'notes/sub/chapter.yaml',
];

const buildFound = (code: FindingCode, subject: string, ...detail: readonly string[]): Finding =>
  prepareFinding(LawFamily.Books, code)(subject, ...detail);

describe('readBookTree', () => {
  it("should read a well-laid book's chapters in their layers, nested under their parents", () => {
    // Act
    const tree = readBookTree('std', wellLaidPaths);

    // Assert
    expect(tree.chapters).toStrictEqual(
      new Map([
        [
          ChapterId.create('python'),
          {
            folder: 'languages/@python',
            layer: Layer.Languages,
            parent: undefined,
          },
        ],
        [
          ChapterId.create('django'),
          {
            folder: 'languages/@python/@django',
            layer: Layer.Languages,
            parent: ChapterId.create('python'),
          },
        ],
      ]),
    );
  });

  it('should read each file of a well-laid book by its role, at its chapter and slice, hidden files skipped, with no finding', () => {
    // Act
    const { files, findings } = readBookTree('std', wellLaidPaths);

    // Assert
    expect({
      files: files.map(({ path, place, role }) => `${role} of ${Place.getName(place)}: ${path}`),
      findings,
    }).toStrictEqual({
      files: [
        'book of core: book.yaml',
        'vocabulary of core: core/vocabulary.yaml',
        'markers of core: core/markers.yaml',
        'chapter of core: core/chapter.yaml',
        'vocabulary of core:code: core/_code/vocabulary.yaml',
        'markers of core:code: core/_code/markers.yaml',
        'preset of core:code: core/_code/presets/strict.yaml',
        'rule of core:code: core/_code/rules/keep-it.md',
        'preset of core: core/presets/a.yaml',
        'preset of core: core/presets/nested/b.yaml',
        'vocabulary of python: languages/@python/vocabulary.yaml',
        'markers of python: languages/@python/markers.yaml',
        'chapter of python: languages/@python/chapter.yaml',
        'vocabulary of django: languages/@python/@django/vocabulary.yaml',
        'markers of django: languages/@python/@django/markers.yaml',
        'chapter of django: languages/@python/@django/chapter.yaml',
      ],
      findings: [],
    });
  });

  it.each<{
    readonly code: FindingCode;
    readonly condition: string;
    readonly findings: readonly Finding[];
  }>([
    {
      code: FindingCode.BookRecordMissing,
      condition: 'the book holds no book record',
      findings: [
        buildFound(FindingCode.BookRecordMissing, 'std'),
      ],
    },
    {
      code: FindingCode.ChapterRecordMissing,
      condition: 'a chapter holds no chapter record',
      findings: [
        buildFound(FindingCode.ChapterRecordMissing, 'core', 'core'),
      ],
    },
    {
      code: FindingCode.RecordFileMissing,
      condition: 'a level lacks a record file',
      findings: [
        buildFound(FindingCode.RecordFileMissing, 'core', 'markers.yaml'),
        buildFound(FindingCode.RecordFileMissing, 'core:code', 'markers.yaml'),
      ],
    },
    {
      code: FindingCode.UnknownFile,
      condition: 'a file lies outside the layout',
      findings: [
        buildFound(FindingCode.UnknownFile, 'core/notes.txt', FindingReason.FileOutsideLayout),
        buildFound(
          FindingCode.UnknownFile,
          'core/_code/extra.txt',
          FindingReason.FileOutsideLayout,
        ),
        buildFound(FindingCode.UnknownFile, 'languages/README.md', FindingReason.FileOutsideLayout),
      ],
    },
    {
      code: FindingCode.ChapterInCore,
      condition: 'a chapter lies in core',
      findings: [
        buildFound(FindingCode.ChapterInCore, 'core/@inner'),
      ],
    },
    {
      code: FindingCode.UnknownFolder,
      condition: 'a folder is no layer, chapter, slice or rules folder',
      findings: [
        buildFound(FindingCode.UnknownFolder, 'core/_code/other', FindingReason.FolderInSlice),
        buildFound(FindingCode.UnknownFolder, 'core/misc', FindingReason.NotChapterOrSlice),
        buildFound(FindingCode.UnknownFolder, 'core/rules', FindingReason.RulesOutsideSlice),
        buildFound(FindingCode.UnknownFolder, 'langauges', FindingReason.NotLayer),
        buildFound(FindingCode.UnknownFolder, 'languages/@', FindingReason.NotChapter),
        buildFound(
          FindingCode.UnknownFolder,
          'languages/@python/@',
          FindingReason.NotChapterOrSlice,
        ),
        buildFound(FindingCode.UnknownFolder, 'languages/extras', FindingReason.NotChapter),
        buildFound(FindingCode.UnknownFolder, 'manual', FindingReason.NotLayer),
      ],
    },
    {
      code: FindingCode.NotRuleFile,
      condition: 'a rules folder holds what is no rule file',
      findings: [
        buildFound(FindingCode.NotRuleFile, 'core/_code/rules/notes.txt'),
        buildFound(FindingCode.NotRuleFile, 'core/_code/rules/deep'),
      ],
    },
    {
      code: FindingCode.DuplicateId,
      condition: 'a chapter is written in two layers',
      findings: [
        prepareFinding(LawFamily.Records, FindingCode.DuplicateId)(
          'python',
          'platforms/@python',
          'languages/@python',
        ),
      ],
    },
  ])(
    'should find every file and folder that lies out of the layout when $condition',
    ({ code, findings }) => {
      // Act
      const tree = readBookTree('std', misplacedPaths);

      // Assert
      expect(listOfCode(tree.findings, code)).toStrictEqual(findings);
    },
  );

  it('should read only the files that lie where the layout puts them', () => {
    // Act
    const tree = readBookTree('std', misplacedPaths);

    // Assert
    expect([
      [
        ...tree.chapters.keys(),
      ],
      tree.files.map((file) => file.path),
    ]).toStrictEqual([
      [
        ChapterId.create('python'),
      ],
      [
        'core/vocabulary.yaml',
        'core/_code/vocabulary.yaml',
        'languages/@python/vocabulary.yaml',
        'languages/@python/markers.yaml',
        'languages/@python/chapter.yaml',
      ],
    ]);
  });

  it('should read core whole when a layer read before it holds a chapter of its name', () => {
    // Act
    const tree = readBookTree('std', [
      'capabilities/@core/chapter.yaml',
      'capabilities/@core/markers.yaml',
      'capabilities/@core/vocabulary.yaml',
      'core/chapter.yaml',
      'core/markers.yaml',
      'core/vocabulary.yaml',
    ]);

    // Assert
    expect(tree.files.map((file) => file.path)).toStrictEqual([
      'capabilities/@core/vocabulary.yaml',
      'capabilities/@core/markers.yaml',
      'capabilities/@core/chapter.yaml',
      'core/vocabulary.yaml',
      'core/markers.yaml',
      'core/chapter.yaml',
    ]);
  });

  it('should find what lies in the folder of the grammars and is none', () => {
    // Act
    const { files, findings } = readBookTree('std', [
      'book.yaml',
      'grammars/c_sharp.wasm',
      'grammars/Go.wasm',
      'grammars/README.md',
      'grammars/web/go.wasm',
    ]);

    // Assert
    expect({
      files: files.map((file) => file.path),
      findings,
    }).toStrictEqual({
      files: [
        'book.yaml',
      ],
      findings: [
        buildFound(FindingCode.UnknownFile, 'grammars/Go.wasm', FindingReason.NotGrammarFile),
        buildFound(FindingCode.UnknownFile, 'grammars/README.md', FindingReason.NotGrammarFile),
        buildFound(FindingCode.UnknownFolder, 'grammars/web', FindingReason.NotGrammarFile),
      ],
    });
  });

  it('should find a grammar in a layer by its path alone, no file of its folder, and pass over a hidden one and one out of the layers', () => {
    // Act
    const { files, findings } = readBookTree('std', [
      'book.yaml',
      'core/chapter.yaml',
      'core/grammars/go.wasm',
      'core/markers.yaml',
      'core/presets/._go.wasm',
      'core/presets/copied/go.wasm',
      'core/vocabulary.yaml',
      'tools/go.wasm',
    ]);

    // Assert
    expect({
      files: files.map((file) => file.path),
      findings,
    }).toStrictEqual({
      files: [
        'book.yaml',
        'core/vocabulary.yaml',
        'core/markers.yaml',
        'core/chapter.yaml',
      ],
      findings: [
        buildFound(
          FindingCode.UnknownFile,
          'core/grammars/go.wasm',
          FindingReason.GrammarOutsideFolder,
        ),
        buildFound(
          FindingCode.UnknownFile,
          'core/presets/copied/go.wasm',
          FindingReason.GrammarOutsideFolder,
        ),
      ],
    });
  });

  it('should find a file in the place of the grammars', () => {
    // Act
    const { findings } = readBookTree('std', [
      'book.yaml',
      'grammars',
    ]);

    // Assert
    expect(findings).toStrictEqual([
      buildFound(FindingCode.UnknownFile, 'grammars', FindingReason.NotGrammarFile),
    ]);
  });

  it('should find only the missing book record of a book of no file', () => {
    // Act
    const tree = readBookTree('std', []);

    // Assert
    expect(tree).toStrictEqual({
      chapters: new Map(),
      files: [],
      findings: [
        buildFound(FindingCode.BookRecordMissing, 'std'),
      ],
    });
  });
});
