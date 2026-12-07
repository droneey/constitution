import type { YamlMap } from '../../document/value-objects';
import {
  createRecordFinding,
  RecordField,
  splitMark,
  YamlRead,
  YamlReadStatus,
  YamlValue,
} from '../../document/value-objects';
import type { Finding } from '../../finding/value-objects';
import { createFinding, FindingCode, FindingReason, LawFamily } from '../../finding/value-objects';
import { readRegexPlace } from '../../place/value-objects';
import type { Place } from '../../record/value-objects';
import { coreChapter } from '../../shelf/value-objects';
import type { BookPresets, PresetBase, PresetEntry } from '../value-objects';
import {
  BASE_KEY,
  checkIsPresetFile,
  excludeVariable,
  listSettingTexts,
  PresetTag,
  readRegex,
  readRegexText,
} from '../value-objects';
import { createBadValueFinding } from './preset-text-check.service';
import { checkEntryFiles } from './preset-vocabulary-check.service';

interface PresetFileAt {
  readonly path: string;
  readonly place: Place;
}

interface PresetTexts {
  readonly chapters: ReadonlySet<string>;
  readonly decoded: ReadonlyMap<string, YamlRead>;
  readonly files: readonly PresetFileAt[];
  readonly texts: ReadonlyMap<string, string>;
}

const readWith = (
  subject: string,
  raw: YamlValue,
): {
  readonly chapters: readonly string[];
  readonly findings: readonly Finding[];
} => {
  const items = Array.isArray(raw) ? raw : [];

  return {
    chapters: items.filter((listed): listed is string => typeof listed === 'string'),
    findings: [
      ...(raw !== undefined && !Array.isArray(raw)
        ? [
            createRecordFinding(FindingCode.WrongType, subject, [
              FindingReason.ChaptersExpected,
              RecordField.With,
            ]),
          ]
        : []),
      ...items.flatMap((listed, index) =>
        typeof listed === 'string'
          ? []
          : [
              createRecordFinding(FindingCode.WrongType, subject, [
                FindingReason.ChapterIdExpected,
                `with[${index + 1}]`,
              ]),
            ],
      ),
    ],
  };
};

const readBody = (fields: YamlMap): YamlMap =>
  new Map(
    [
      ...fields,
    ].filter(([key]) => key !== RecordField.With && key !== RecordField.Whole),
  );

const checkItemShape = (
  subject: string,
  given: {
    readonly chapters: ReadonlySet<string>;
    readonly isBase: boolean;
    readonly raw: YamlValue;
    readonly shown: string;
  },
): readonly Finding[] => {
  const tagged = YamlValue.readAsTagged(given.raw);
  const fields = YamlValue.untag(given.raw);

  if (!YamlValue.checkIsMap(fields)) {
    return [
      createRecordFinding(FindingCode.WrongType, subject, [
        FindingReason.EntryExpected,
        given.shown,
      ]),
    ];
  }

  return [
    ...[
      ...fields.keys(),
    ]
      .filter(
        (key) =>
          !given.isBase &&
          key !== RecordField.With &&
          key !== RecordField.Whole &&
          given.chapters.has(key),
      )
      .map((key) =>
        createBadValueFinding(subject, [
          FindingReason.ChapterAsKey,
          key,
        ]),
      ),
    ...(tagged === undefined
      ? []
      : [
          createBadValueFinding(subject, [
            FindingReason.TagOnEntry,
            tagged.tag,
          ]),
        ]),
  ];
};

const checkRegexPlaces = (subject: string, body: YamlMap): readonly Finding[] => {
  const findings: Finding[] = [];

  const visit = (raw: YamlValue): void => {
    const regex = readRegex(raw);

    if (regex !== undefined) {
      // Why: a part of a place is a list's item, and `!regex` writes a whole place as one regex.
      const part = listSettingTexts(raw).find((text) => new RegExp(splitMark.source).test(text));

      if (part !== undefined) {
        findings.push(
          createBadValueFinding(subject, [
            FindingReason.SplitNotWhole,
            part,
          ]),
        );
      } else if (
        regex.value !== excludeVariable &&
        readRegexPlace(regex.value) === undefined &&
        readRegexText(regex.value) === undefined
      ) {
        findings.push(
          createRecordFinding(FindingCode.WrongType, subject, [
            FindingReason.RegexPlaceExpected,
            `!${PresetTag.Regex}`,
          ]),
        );
      }

      return;
    }

    const built = YamlValue.untag(raw);

    if (Array.isArray(built)) {
      built.forEach(visit);
    } else if (YamlValue.checkIsMap(built)) {
      [
        ...built.values(),
      ].forEach(visit);
    }
  };

  visit(body);

  return findings;
};

interface PresetRead {
  readonly bases: readonly PresetBase[];
  readonly copied: readonly string[];
  readonly entries: readonly PresetEntry[];
  readonly findings: readonly Finding[];
}

const readFindings = (findings: readonly Finding[]): PresetRead => ({
  bases: [],
  // Stryker disable next-line ArrayDeclaration: a copied path that names no file leaves every file uncopied as it was
  copied: [],
  entries: [],
  findings,
});

const joinRead = (read: readonly PresetRead[]): PresetRead => ({
  bases: read.flatMap((each) => each.bases),
  copied: read.flatMap((each) => each.copied),
  entries: read.flatMap((each) => each.entries),
  findings: read.flatMap((each) => each.findings),
});

interface PresetKeyAt {
  readonly file: PresetFileAt;
  readonly key: string;
  readonly raw: YamlValue;
  readonly tool: string;
}

const readPresetItem = (
  texts: PresetTexts,
  at: PresetKeyAt & {
    readonly member: YamlValue;
    readonly named: string;
  },
): PresetRead => {
  const { file, key, member, named, tool } = at;
  const { place } = file;
  const isBase = key === BASE_KEY;
  const shape = checkItemShape(key, {
    chapters: texts.chapters,
    isBase,
    raw: member,
    shown: file.path,
  });
  const fields = YamlValue.untag(member);

  if (!YamlValue.checkIsMap(fields)) {
    return readFindings(shape);
  }

  const withs = readWith(key, fields.get(RecordField.With));
  const body = readBody(fields);
  const isWhole = fields.get(RecordField.Whole) === true;
  const isWholeWrong =
    !isBase && fields.has(RecordField.Whole) && typeof fields.get(RecordField.Whole) !== 'boolean';
  const checked = checkEntryFiles(
    {
      isBase,
      presetFile: file.path,
      reader: place.chapter,
      shown: named,
      subject: key,
    },
    {
      raw: body,
      texts: texts.texts,
    },
  );
  const findings = [
    ...shape,
    ...withs.findings,
    ...(isWholeWrong
      ? [
          createRecordFinding(FindingCode.WrongType, key, [
            FindingReason.BooleanExpected,
            RecordField.Whole,
          ]),
        ]
      : []),
    ...checkRegexPlaces(key, body),
    ...checked.findings,
  ];
  const record = {
    file: named,
    files: body,
    place,
    presetFile: file.path,
    tool,
    with: withs.chapters,
  };

  return isBase
    ? {
        bases: [
          {
            ...record,
            hasWhole: fields.has(RecordField.Whole),
          },
        ],
        copied: checked.copied,
        entries: [],
        findings,
      }
    : {
        bases: [],
        copied: checked.copied,
        entries: [
          {
            ...record,
            isWhole,
            rule: key,
          },
        ],
        findings,
      };
};

const readPresetKey = (texts: PresetTexts, at: PresetKeyAt): PresetRead => {
  const { file, key, raw } = at;

  if (!Array.isArray(raw)) {
    return readFindings([
      createRecordFinding(FindingCode.WrongType, key, [
        FindingReason.EntriesExpected,
        file.path,
      ]),
    ]);
  }

  if (key === BASE_KEY && file.place.slice !== undefined) {
    // Why: a base in a slice is kept unread so that the entry place laws report it misplaced.
    return {
      ...readFindings([]),
      bases: [
        {
          file: file.path,
          files: new Map(),
          hasWhole: false,
          place: file.place,
          presetFile: file.path,
          tool: at.tool,
          with: [],
        },
      ],
    };
  }

  const read = raw.map((member: YamlValue, index) =>
    readPresetItem(texts, {
      ...at,
      member,
      named: raw.length === 1 ? file.path : `${file.path}#${index + 1}`,
    }),
  );

  return joinRead(read);
};

const readPresetFile = (texts: PresetTexts, file: PresetFileAt): PresetRead => {
  const decoded = texts.decoded.get(file.path);
  const place: Place = file.place;
  const name = file.path.slice(file.path.lastIndexOf('/') + 1);
  // Why: a preset file's name ends in `.yaml`, which a core file's tool is named without.
  const tool = place.chapter === coreChapter ? name.slice(0, name.lastIndexOf('.')) : place.chapter;
  const shown = file.path;

  if (decoded === undefined || decoded.status === YamlReadStatus.Refused) {
    return readFindings([
      createRecordFinding(
        FindingCode.Unreadable,
        shown,
        decoded === undefined ? [] : YamlRead.listRefusal(decoded),
      ),
    ]);
  }

  const tree = decoded.value;

  if (!YamlValue.checkIsMap(tree)) {
    return readFindings([
      createRecordFinding(FindingCode.WrongType, shown, [
        FindingReason.PresetMapExpected,
      ]),
    ]);
  }

  const read = [
    ...tree,
  ].map(([key, raw]) =>
    readPresetKey(texts, {
      file,
      key,
      raw,
      tool,
    }),
  );

  return joinRead(read);
};

const readPresets = (
  texts: PresetTexts,
): BookPresets & {
  readonly findings: readonly Finding[];
} => {
  const { files } = texts;
  const read = joinRead(
    files.filter((file) => checkIsPresetFile(file.path)).map((file) => readPresetFile(texts, file)),
  );
  const copied = new Set(read.copied);
  const uncopied = files
    .filter((file) => !(checkIsPresetFile(file.path) || copied.has(file.path)))
    .map((file) => file.path);

  return {
    bases: read.bases,
    entries: read.entries,
    findings: [
      ...read.findings,
      ...uncopied.map((path) =>
        createFinding(LawFamily.Books, FindingCode.UnknownFile, {
          detail: [
            FindingReason.FileNotCopied,
          ],
          subject: path,
        }),
      ),
    ],
    uncopied,
  };
};

export { readPresets };
