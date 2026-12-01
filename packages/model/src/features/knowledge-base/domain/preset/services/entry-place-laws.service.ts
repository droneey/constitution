import { listEntryReads, PresetBook } from '../../contents/value-objects';
import { RecordField } from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import {
  createFinding,
  FindingCode,
  FindingReason,
  LawFamily,
  listDistinctFindings,
  SHOWN_UTF16_UNITS,
} from '../../finding/value-objects';
import { Place, Placed, RecordId } from '../../record/value-objects';
import { checkIsPlaceSeen } from '../../scope/value-objects';
import { ChapterId, Shelf } from '../../shelf/value-objects';
import type { PresetEntry, PresetRecords } from '../value-objects';
import {
  BASE_KEY,
  getFilePath,
  KEY_TAG,
  listPlainTexts,
  presetsLayout,
  presetsVariable,
} from '../value-objects';

const prepareFinding =
  (family: LawFamily, code: FindingCode) =>
  (subject: string, detail: readonly string[]): Finding =>
    createFinding(family, code, {
      detail,
      subject,
    });

const listSliceFindings = (book: PresetBook, presets: PresetRecords): readonly Finding[] => [
  ...presets.entries.flatMap((entry) => {
    const rule = book.rules.get(entry.rule);

    if (entry.place.slice === undefined) {
      return [
        prepareFinding(LawFamily.Books, FindingCode.RecordMisplaced)(entry.file, [
          entry.rule,
          FindingReason.ChapterLevel,
        ]),
      ];
    }

    return rule !== undefined &&
      !RecordId.checkIsQualified(rule.id) &&
      rule.place.slice !== entry.place.slice
      ? [
          prepareFinding(LawFamily.Books, FindingCode.RecordMisplaced)(entry.file, [
            entry.rule,
            Place.writeSlice(rule.place),
          ]),
        ]
      : [];
  }),
  ...presets.bases.flatMap(({ file, place }) =>
    place.slice === undefined
      ? []
      : [
          prepareFinding(LawFamily.Books, FindingCode.RecordMisplaced)(file, [
            BASE_KEY,
            Place.writeSlice(place),
          ]),
        ],
  ),
];

const listMisplacedFindings = (book: PresetBook, presets: PresetRecords): readonly Finding[] => {
  const { shelf } = book.values;

  const checkIsMoreSpecific = (chapter: string, home: ChapterId): boolean =>
    ChapterId.checkIsAmong(chapter, shelf.chapters) &&
    Shelf.checkIsMoreSpecific(shelf, {
      chapter,
      than: home,
    });

  return [
    ...presets.entries.flatMap((entry) =>
      [
        ...new Set([
          ...entry.with,
          ...PresetBook.listEntryHeads(book, entry),
        ]),
      ]
        .filter((chapter) => checkIsMoreSpecific(chapter, entry.place.chapter))
        .map((chapter) =>
          prepareFinding(LawFamily.Books, FindingCode.Misplaced)(entry.file, [
            entry.rule,
            entry.place.chapter,
            chapter,
          ]),
        ),
    ),
    ...presets.bases
      .filter((base) => base.place.slice === undefined)
      .flatMap((base) =>
        base.with
          .filter((chapter) => checkIsMoreSpecific(chapter, base.place.chapter))
          .map((chapter) =>
            prepareFinding(LawFamily.Books, FindingCode.Misplaced)(base.file, [
              BASE_KEY,
              base.place.chapter,
              chapter,
            ]),
          ),
      ),
  ];
};

const listWithImpliedFindings = (
  book: PresetBook,
  entries: readonly PresetEntry[],
): readonly Finding[] => {
  const { shelf } = book.values;

  return listDistinctFindings(
    entries.flatMap((entry) => {
      const heads = PresetBook.listEntryHeads(book, entry);

      const listImpliedFindings = (
        by: readonly string[],
        readChapters: (chapter: string) => ReadonlySet<string>,
      ): readonly Finding[] =>
        entry.with.flatMap((chapter) =>
          by
            .filter((other) => other !== chapter && readChapters(other).has(chapter))
            .map((other) =>
              prepareFinding(LawFamily.With, FindingCode.WithImplied)(entry.file, [
                entry.rule,
                chapter,
                other,
              ]),
            ),
        );

      return [
        ...entry.with.flatMap((chapter) =>
          heads
            .filter((head) =>
              ChapterId.checkIsAmong(
                chapter,
                Shelf.closeChapters(shelf, [
                  head,
                ]),
              ),
            )
            .map((head) =>
              prepareFinding(LawFamily.With, FindingCode.WithImplied)(entry.file, [
                entry.rule,
                chapter,
                head,
              ]),
            ),
        ),
        ...listImpliedFindings(entry.with, (other) =>
          Shelf.closeChapters(
            shelf,
            ChapterId.readAll([
              other,
            ]),
          ),
        ),
      ];
    }),
  );
};

interface MissingName {
  readonly family: LawFamily;
  readonly named: readonly [
    string,
    string,
    string,
  ];
}

const listMissingNames = (book: PresetBook, presets: PresetRecords): readonly MissingName[] => {
  const { shelf } = book.values;
  const missing = new Map<string, MissingName>();
  const parameters = new Set(book.read.parameters.map((parameter) => parameter.id));
  const concepts = new Set(book.read.concepts.map((concept) => concept.id));

  const add = (name: MissingName): void => {
    missing.set(
      JSON.stringify([
        name.family,
        ...name.named,
      ]),
      name,
    );
  };

  for (const entry of presets.entries) {
    const reads = listEntryReads(entry.files);

    if (!book.rules.has(entry.rule)) {
      add({
        family: LawFamily.Names,
        named: [
          entry.tool,
          'entry',
          entry.rule,
        ],
      });
    }

    for (const parameter of [
      ...reads.parameters,
    ].filter((read) => !parameters.has(read))) {
      add({
        family: LawFamily.Parameters,
        named: [
          entry.tool,
          'preset',
          parameter,
        ],
      });
    }

    for (const concept of [
      ...reads.concepts,
    ].filter((read) => !concepts.has(read))) {
      add({
        family: LawFamily.Terms,
        named: [
          entry.tool,
          'preset',
          concept,
        ],
      });
    }
  }

  for (const each of [
    ...presets.entries,
    ...presets.bases,
  ]) {
    for (const chapter of each.with.filter(
      (named) => !ChapterId.checkIsAmong(named, shelf.chapters),
    )) {
      add({
        family: LawFamily.Names,
        named: [
          each.tool,
          RecordField.With,
          chapter,
        ],
      });
    }
  }

  return [
    ...missing.values(),
  ];
};

const listEntryNameFindings = (book: PresetBook, presets: PresetRecords): readonly Finding[] => {
  const { shelf } = book.values;
  const own = book.read.book?.id;

  return [
    ...presets.entries.flatMap((entry) => {
      const rule = book.rules.get(entry.rule);

      return rule === undefined ||
        !RecordId.checkIsQualified(rule.id) ||
        checkIsPlaceSeen(shelf, {
          reader: PresetBook.placeEntry(book, entry),
          named: Placed.create(own, {
            id: rule.id,
            place: rule.place,
            // Stryker disable next-line ArrayDeclaration: a place's sight reads no condition of the record it names
            with: [],
          }),
        })
        ? []
        : [
            prepareFinding(LawFamily.Names, FindingCode.EntryOutsideScope)(entry.file, [
              entry.rule,
              Place.getQualifiedName(rule.place, RecordId.getBook(rule.id, own)),
            ]),
          ];
    }),
    ...listMissingNames(book, presets).map(({ family, named: [tool, via, target] }) =>
      prepareFinding(family, FindingCode.NamesNothing)(tool, [
        'tool',
        via,
        target,
      ]),
    ),
  ];
};

const listFileFindings = (presets: PresetRecords): readonly Finding[] =>
  [
    ...presets.entries.map((entry) => ({
      files: entry.files,
      kind: 'entry',
      reader: entry.place.chapter,
      shown: entry.file,
      subject: entry.rule,
    })),
    ...presets.bases
      .filter((base) => base.place.slice === undefined)
      .map((base) => ({
        files: base.files,
        kind: 'base',
        reader: base.place.chapter,
        shown: base.file,
        subject: base.file,
      })),
  ].flatMap(({ files, kind, reader, shown, subject }) => [
    ...[
      ...files.keys(),
    ]
      .map((fileKey) => getFilePath(fileKey).replace(KEY_TAG, ''))
      .filter(
        (key) =>
          key.startsWith(presetsVariable) && !key.startsWith(`${presetsVariable}/${reader}/`),
      )
      .map((key) =>
        prepareFinding(LawFamily.Books, FindingCode.PresetFileMisplaced)(shown, [
          subject,
          key,
        ]),
      ),
    ...listPlainTexts(files)
      .filter((text) => presetsLayout.test(text))
      .map((text) =>
        prepareFinding(LawFamily.Lints, FindingCode.LayoutRestated)(subject, [
          kind,
          text.slice(0, SHOWN_UTF16_UNITS),
          shown,
        ]),
      ),
  ]);

export {
  listEntryNameFindings,
  listFileFindings,
  listMisplacedFindings,
  listSliceFindings,
  listWithImpliedFindings,
};
