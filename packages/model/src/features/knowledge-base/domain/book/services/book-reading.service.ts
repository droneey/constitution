import type { ChapterRecord, SetItem } from '../../chapter/value-objects';
import { Layer } from '../../chapter/value-objects';
import { BookValues } from '../../contents/value-objects';
import { checkFields } from '../../document/services';
import type { Built, Entry, KeptEntry, YamlMap } from '../../document/value-objects';
import {
  createRecordFinding,
  keepById,
  listRecordEntries,
  RecordField,
  RecordShape,
  YamlRead,
  YamlReadStatus,
  YamlValue,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { FindingCode, FindingReason } from '../../finding/value-objects';
import { buildMarker } from '../../marker/services';
import { readPresets } from '../../preset/services';
import { Place } from '../../record/value-objects';
import { buildRule } from '../../rule/services';
import type { RuleFileParts } from '../../rule/value-objects';
import { BookId, ChapterId, coreChapter, Requirement } from '../../shelf/value-objects';
import { buildConcept, buildFactType, buildParameter } from '../../vocabulary/services';
import type {
  BookDraft,
  BookFileAt,
  BookGrammar,
  BookRecord,
  CutRule,
  ReadBook,
} from '../value-objects';
import { BOOK_FILE, FileRole, RULE_EXTENSION, readGrammarName } from '../value-objects';

// Why: the reader finds a book's test code by the book's own concept of it,
// whose markers say where it lies.
const TEST_CODE = 'test-code';

interface BookTexts extends BookDraft {
  readonly decoded: ReadonlyMap<string, YamlRead>;
}

interface Gathered {
  readonly concepts: (Entry & {
    readonly id: YamlValue;
  })[];
  readonly factTypes: (Entry & {
    readonly id: YamlValue;
  })[];
  readonly findings: Finding[];
  readonly markers: (Entry & {
    readonly id: YamlValue;
  })[];
  readonly parameters: (Entry & {
    readonly id: YamlValue;
  })[];
  readonly rules: (Entry & {
    readonly id: YamlValue;
    readonly parts: RuleFileParts;
  })[];
}

const addId = (
  entry: Entry,
): Entry & {
  readonly id: YamlValue;
} => ({
  ...entry,
  id: entry.fields.get(RecordField.Id),
});

const readDecodedTree = (texts: BookTexts, path: string): Built<YamlValue> => {
  const decoded = texts.decoded.get(path);

  if (decoded === undefined) {
    return {
      findings: [],
      record: undefined,
    };
  }

  return decoded.status === YamlReadStatus.Read
    ? {
        findings: [],
        record: decoded.value,
      }
    : {
        findings: [
          createRecordFinding(FindingCode.Unreadable, path, YamlRead.listRefusal(decoded)),
        ],
        record: undefined,
      };
};

const readRecordFile = (
  texts: BookTexts,
  path: string,
  subject: string,
): Built<YamlMap | undefined> => {
  const { findings, record: tree } = readDecodedTree(texts, path);

  if (YamlValue.checkIsMap(tree)) {
    return {
      findings,
      record: tree,
    };
  }

  return {
    findings:
      texts.decoded.get(path)?.status === YamlReadStatus.Read
        ? [
            createRecordFinding(FindingCode.NotRecord, subject, YamlValue.listKind(tree)),
          ]
        : findings,
    record: undefined,
  };
};

const readBookFile = (texts: BookTexts, file: BookFileAt): Built<BookRecord | undefined> => {
  const { findings, record: tree } = readRecordFile(texts, file.path, BOOK_FILE);

  if (tree === undefined) {
    return {
      findings,
      record: undefined,
    };
  }

  const id = BookId.read(YamlValue.readAsText(tree.get(RecordField.Id)) ?? '');

  return {
    findings: [
      ...findings,
      ...checkFields(RecordShape.Book, {
        fields: tree,
        subject: id ?? BOOK_FILE,
      }),
    ],
    record: {
      id,
      requires: YamlValue.listTexts(tree.get(RecordField.Requires)).flatMap(
        (text) => Requirement.read(text) ?? [],
      ),
    },
  };
};

const readSets = (subject: string, raw: YamlValue): Built<ReadonlyMap<string, SetItem>> => {
  const findings: Finding[] = [];
  const sets = new Map<string, SetItem>();

  for (const [parameter, setting] of YamlValue.readAsMap(raw) ?? []) {
    if (!YamlValue.checkIsMap(setting)) {
      findings.push(
        createRecordFinding(FindingCode.WrongType, subject, [
          FindingReason.SetItemExpected,
          `sets.${parameter}`,
        ]),
      );

      continue;
    }

    const holdsIn = setting.get(RecordField.In);
    const isConcepts =
      Array.isArray(holdsIn) && holdsIn.every((concept) => typeof concept === 'string');

    findings.push(
      ...[
        RecordField.Value,
        RecordField.In,
      ]
        .filter((field) => !setting.has(field))
        .map((field) =>
          createRecordFinding(FindingCode.MissingField, subject, [
            `sets.${parameter}.${field}`,
          ]),
        ),
      ...setting
        .keys()
        .filter((field) => field !== RecordField.Value && field !== RecordField.In)
        .map((field) =>
          createRecordFinding(FindingCode.ExtraField, subject, [
            `sets.${parameter}.${field}`,
          ]),
        ),
      ...(setting.has(RecordField.In) && !isConcepts
        ? [
            createRecordFinding(FindingCode.WrongType, subject, [
              FindingReason.ConceptsExpected,
              `sets.${parameter}.in`,
            ]),
          ]
        : []),
    );

    if (setting.has(RecordField.Value) && isConcepts) {
      sets.set(parameter, {
        holdsIn: YamlValue.listTexts(holdsIn),
        value: setting.get(RecordField.Value),
      });
    }
  }

  return {
    findings,
    record: sets,
  };
};

const readChapterFile = (texts: BookTexts, file: BookFileAt): Built<ChapterRecord | undefined> => {
  const { chapter } = file.place;
  const { findings, record: tree } = readRecordFile(texts, file.path, chapter);
  const folder = texts.tree.chapters.get(chapter);

  if (tree === undefined) {
    return {
      findings,
      record: undefined,
    };
  }

  const sets = readSets(chapter, tree.get(RecordField.Sets));

  return {
    findings: [
      ...findings,
      ...checkFields(RecordShape.Chapter, {
        fields: tree,
        subject: chapter,
      }),
      ...(chapter === coreChapter && YamlValue.listItems(tree.get(RecordField.Requires)).length > 0
        ? [
            createRecordFinding(FindingCode.BadValue, coreChapter, [
              FindingReason.CoreRequires,
              RecordField.Requires,
            ]),
          ]
        : []),
      ...sets.findings,
    ],
    record: {
      id: chapter,
      layer: folder?.layer ?? Layer.Core,
      parent: folder?.parent,
      requires: ChapterId.readAll(YamlValue.listTexts(tree.get(RecordField.Requires))),
      sets: sets.record,
    },
  };
};

const gatherVocabulary = (texts: BookTexts, file: BookFileAt, gathered: Gathered): void => {
  const { findings, record: tree } = readDecodedTree(texts, file.path);

  gathered.findings.push(...findings);

  if (tree === undefined) {
    return;
  }

  if (!YamlValue.checkIsMap(tree)) {
    gathered.findings.push(
      createRecordFinding(FindingCode.NotRecord, file.path, YamlValue.listKind(tree)),
    );

    return;
  }

  gathered.findings.push(
    ...checkFields(RecordShape.Vocabulary, {
      fields: tree,
      subject: file.path,
    }),
  );

  for (const [field, into] of [
    [
      RecordField.Concepts,
      gathered.concepts,
    ],
    [
      RecordField.FactTypes,
      gathered.factTypes,
    ],
    [
      RecordField.Parameters,
      gathered.parameters,
    ],
  ] as const) {
    const listed = listRecordEntries(tree.get(field), {
      place: file.place,
      where: `${file.path}:${field}`,
    });

    gathered.findings.push(...listed.findings);
    into.push(...listed.entries.map(addId));
  }
};

const gatherMarkers = (texts: BookTexts, file: BookFileAt, gathered: Gathered): void => {
  const decoded = readDecodedTree(texts, file.path);
  const listed = listRecordEntries(decoded.record, {
    place: file.place,
    where: file.path,
  });

  gathered.findings.push(...decoded.findings, ...listed.findings);
  gathered.markers.push(...listed.entries.map(addId));
};

const gatherRule = (texts: BookTexts, cut: CutRule, gathered: Gathered): void => {
  const { file } = cut;
  const name = file.path.slice(file.path.lastIndexOf('/') + 1);
  const id = name.endsWith(RULE_EXTENSION) ? name.slice(0, -RULE_EXTENSION.length) : name;

  gathered.findings.push(
    ...cut.parts.problems.map((problem) => createRecordFinding(problem.code, id, problem.detail)),
  );

  const front = texts.decoded.get(file.path);

  if (front === undefined) {
    return;
  }

  if (front.status === YamlReadStatus.Refused) {
    gathered.findings.push(
      createRecordFinding(FindingCode.Unreadable, id, YamlRead.listRefusal(front)),
    );
  } else if (YamlValue.checkIsMap(front.value)) {
    gathered.rules.push({
      fields: front.value,
      id,
      parts: cut.parts,
      place: file.place,
      where: file.path,
    });
  } else {
    gathered.findings.push(
      createRecordFinding(FindingCode.NotRecord, id, YamlValue.listKind(front.value)),
    );
  }
};

const buildKept = <
  T,
  TEntry extends Entry & {
    readonly id: YamlValue;
  },
>(
  entries: readonly TEntry[],
  build: (entry: TEntry & KeptEntry) => Built<T>,
): Built<readonly T[]> => {
  const { findings, kept } = keepById(entries);
  const built = kept.map(build);

  return {
    findings: [
      ...findings,
      ...built.flatMap((each) => each.findings),
    ],
    record: built.map((each) => each.record),
  };
};

const listFiles = (texts: BookTexts, role: FileRole): readonly BookFileAt[] =>
  texts.tree.files.filter((file) => file.role === role);

const listGrammars = ({ grammars }: BookTexts): ReadonlyMap<string, BookGrammar> =>
  new Map(
    grammars.flatMap((grammar) => {
      const name = readGrammarName(grammar.path);

      return name === undefined
        ? []
        : [
            [
              name,
              grammar,
            ],
          ];
    }),
  );

const readDraftedBook = (draft: BookDraft, decoded: ReadonlyMap<string, YamlRead>): ReadBook => {
  const texts: BookTexts = {
    ...draft,
    decoded,
  };
  const gathered: Gathered = {
    concepts: [],
    factTypes: [],
    findings: [
      ...texts.tree.findings,
    ],
    markers: [],
    parameters: [],
    rules: [],
  };
  const [bookFile] = listFiles(texts, FileRole.Book);
  const book = bookFile === undefined ? undefined : readBookFile(texts, bookFile);
  const chapters = listFiles(texts, FileRole.Chapter).map((file) => readChapterFile(texts, file));

  gathered.findings.push(
    ...(book?.findings ?? []),
    ...chapters.flatMap((chapter) => chapter.findings),
  );

  for (const file of listFiles(texts, FileRole.Vocabulary)) {
    gatherVocabulary(texts, file, gathered);
  }

  for (const file of listFiles(texts, FileRole.Markers)) {
    gatherMarkers(texts, file, gathered);
  }

  for (const cut of texts.rules) {
    gatherRule(texts, cut, gathered);
  }

  const concepts = buildKept(gathered.concepts, buildConcept);
  const factTypes = buildKept(gathered.factTypes, buildFactType);
  const markers = buildKept(gathered.markers, buildMarker);
  const parameters = buildKept(gathered.parameters, buildParameter);
  const rules = buildKept(gathered.rules, (entry) => buildRule(entry, entry.parts));
  const records = {
    book: book?.record,
    chapters: chapters.flatMap((chapter) => chapter.record ?? []),
    concepts: concepts.record,
    context: {
      books: [],
      chapters: new Set<ChapterId>(),
      rules: [],
      settings: [],
    },
    parameters: parameters.record,
  };
  const values = BookValues.create(records);
  const testCode = BookValues.createJoin(
    values,
    BookValues.listGlobMarkers(values, markers.record),
  );
  const presets = readPresets({
    chapters: new Set(texts.tree.chapters.keys()),
    decoded: texts.decoded,
    // Why: a book's test code tests its plugins beside them and is no content of the book,
    // so no entry copies it.
    files: listFiles(texts, FileRole.Preset).filter(
      (file) =>
        !testCode.decide({
          concept: TEST_CODE,
          path: file.path,
        }).isMarked,
    ),
    texts: texts.texts,
  });

  return {
    ...records,
    factTypes: factTypes.record,
    findings: [
      ...gathered.findings,
      ...presets.findings,
      ...concepts.findings,
      ...factTypes.findings,
      ...markers.findings,
      ...parameters.findings,
      ...rules.findings,
    ],
    grammars: listGrammars(texts),
    markers: markers.record,
    presets: {
      bases: presets.bases,
      entries: presets.entries,
    },
    places: [
      ...new Map(
        texts.tree.files.map((file) => [
          Place.getName(file.place),
          file.place,
        ]),
      ).values(),
    ],
    rules: rules.record,
  };
};

export { readDraftedBook };
