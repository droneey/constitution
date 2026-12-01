import type {
  ChapterRecord,
  ConceptRecord,
  InlinePart,
  Place,
  RuleRecord,
  Statement,
  StatementPart,
  Value,
  ValuesInForce,
} from '@droneey/constitution-model';
import {
  Layer,
  ParameterStatus,
  PartKind,
  StatementStatus,
  ValueKind,
} from '@droneey/constitution-model';

import { MARKDOWN_EXTENSION, PATH_SEPARATOR } from '../../../domain/shared/constants';
import type { SiteBook } from './book.adapter';
import { bookPageOf } from './book-paths.adapter';

interface BookPage {
  readonly description: string;
  readonly markdown: string;
  readonly path: string;
  readonly slugs: readonly string[];
  readonly title: string;
}

interface BookTerm {
  readonly address: string;
  readonly admitted: readonly string[];
  readonly definition: string;
  readonly kindOf: string;
  readonly place: string;
  readonly preferred: string;
}

const INDEX_PAGE = 'index';

const SLICE_MARK = '_';

const ITEM_INDENT = '  ';

const sentenceCase = (word: string): string => `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

const sliceTitleOf = (slice: string): string => sentenceCase(slice.slice(SLICE_MARK.length));

const pluralOf = (count: number, noun: string): string =>
  `${count} ${noun}${count === 1 ? '' : 's'}`;

interface BookIndex {
  readonly baseUrl: string;
  readonly book: SiteBook;
  readonly chains: ReadonlyMap<string, readonly string[]>;
  readonly concepts: ReadonlyMap<string, ConceptRecord>;
  // Why: keyed by an id a record may leave out, so a lookup of none finds none.
  readonly genera: ReadonlyMap<string | undefined, ConceptRecord>;
  readonly layers: ReadonlyMap<string, Layer>;
  readonly rules: ReadonlyMap<string | undefined, RuleRecord>;
  readonly statements: ReadonlyMap<string, Statement | undefined>;
}

// Why: a chapter's folder nests in its parent's, and core's chapter is its layer's folder itself.
const chainOf = (
  chapters: ReadonlyMap<string | undefined, ChapterRecord>,
  chapter: ChapterRecord,
): readonly string[] => {
  const parent = chapters.get(chapter.parent);

  return chapter.layer === Layer.Core
    ? []
    : [
        ...(parent === undefined ? [] : chainOf(chapters, parent)),
        chapter.id,
      ];
};

const indexOf = (book: SiteBook, baseUrl: string): BookIndex => {
  const chapters = new Map<string | undefined, ChapterRecord>(
    book.read.chapters.map((chapter) => [
      chapter.id,
      chapter,
    ]),
  );

  return {
    baseUrl,
    book,
    chains: new Map(
      book.read.chapters.map((chapter) => [
        chapter.id,
        chainOf(chapters, chapter),
      ]),
    ),
    concepts: new Map(
      book.read.concepts.map((concept) => [
        `${book.id}${PATH_SEPARATOR}${concept.id}`,
        concept,
      ]),
    ),
    genera: new Map<string | undefined, ConceptRecord>(
      book.read.concepts.map((concept) => [
        concept.id,
        concept,
      ]),
    ),
    layers: new Map(
      book.read.chapters.map((chapter) => [
        chapter.id,
        chapter.layer,
      ]),
    ),
    rules: new Map<string | undefined, RuleRecord>(
      book.read.rules.map((rule) => [
        rule.id,
        rule,
      ]),
    ),
    statements: new Map(
      book.read.rules.map((rule, position) => [
        rule.id,
        book.statements[position],
      ]),
    ),
  };
};

const pageOfPlace = (index: BookIndex, { chapter, slice }: Place): string =>
  // Stryker disable next-line StringLiteral,ArrayDeclaration: a read book places every record in a chapter it holds
  bookPageOf(index.layers.get(chapter) ?? '', index.chains.get(chapter) ?? [], slice);

const addressOf = (index: BookIndex, page: string, anchor = ''): string =>
  `${index.baseUrl}${PATH_SEPARATOR}${page}${anchor === '' ? '' : `#${anchor}`}`;

const recordLinkOf = (
  index: BookIndex,
  record: {
    readonly id: string;
    readonly place: Place;
  },
  text: string,
): string => `[${text}](${addressOf(index, pageOfPlace(index, record.place), record.id)})`;

const chapterLinkOf = (index: BookIndex, chapter: Place['chapter']): string =>
  `[\`${chapter}\`](${addressOf(
    index,
    pageOfPlace(index, {
      chapter,
      slice: undefined,
    }),
  )})`;

const valueTextOf = (setting: Value): string => {
  switch (setting.kind) {
    case ValueKind.List:
      return setting.items.join(', ');
    case ValueKind.Number:
      return String(setting.number);
    case ValueKind.Text:
      return setting.text;
  }
};

const inForceTextOf = (inForce: ValuesInForce, parameter: string): string => {
  const written = inForce.status === ParameterStatus.Known ? inForce.values.map(valueTextOf) : [];

  return written.length === 0 ? `\${parameter.${parameter}}` : written.join(', ');
};

const inlineTextOf = (part: InlinePart): string =>
  part.kind === PartKind.Parameter ? inForceTextOf(part.inForce, part.parameter) : part.text;

const partTextOf = (index: BookIndex, part: StatementPart): string => {
  switch (part.kind) {
    case PartKind.Code:
      return `\`${part.parts.map(inlineTextOf).join('')}\``;
    case PartKind.Parameter:
      return `\`${inlineTextOf(part)}\``;
    case PartKind.Term: {
      const [concept] = part.concepts.flatMap((id) => index.concepts.get(id) ?? []);

      return concept === undefined
        ? `**${part.written}**`
        : recordLinkOf(index, concept, `**${part.written}**`);
    }
    case PartKind.Text:
      return part.text;
  }
};

const statementTextOf = (index: BookIndex, rule: RuleRecord): string => {
  const statement = index.statements.get(rule.id);

  if (statement?.status !== StatementStatus.Read) {
    return rule.statement;
  }

  const demand = statement.demand.map((part) => partTextOf(index, part)).join('');

  return statement.exempt === undefined
    ? demand
    : `${demand}Exempt: ${statement.exempt.map((part) => partTextOf(index, part)).join('')}`;
};

const ruleMarkdownOf = (index: BookIndex, rule: RuleRecord): string => {
  const tightened = index.rules.get(rule.tightens);
  const tools = [
    ...new Set(
      index.book.read.presets.entries
        .filter((entry) => entry.rule === rule.id)
        .map((entry) => entry.tool),
    ),
  ].toSorted();
  const facts = [
    `**${String(rule.level).toUpperCase()}**`,
    ...(rule.tightens === undefined
      ? []
      : [
          `tightens ${tightened === undefined ? `\`${rule.tightens}\`` : recordLinkOf(index, tightened, `\`${tightened.id}\``)}`,
        ]),
    ...(tools.length === 0
      ? []
      : [
          `held by ${tools.join(', ')}`,
        ]),
  ];

  return [
    `### ${rule.id}`,
    facts.join(' · '),
    statementTextOf(index, rule),
    '#### Why',
    rule.why,
    '#### Examples',
    rule.examples,
  ].join('\n\n');
};

const conceptMarkdownOf = (index: BookIndex, concept: ConceptRecord): string => {
  const genus = index.genera.get(concept.kindOf);
  const facts = [
    ...(concept.admitted.length === 0
      ? []
      : [
          `Also: ${concept.admitted.join(', ')}.`,
        ]),
    ...(genus === undefined
      ? []
      : [
          `Kind of ${recordLinkOf(index, genus, genus.preferred ?? genus.id)}.`,
        ]),
  ];

  return [
    `### ${concept.preferred ?? concept.id} [#${concept.id}]`,
    concept.definition ?? '',
    facts.join(' '),
  ]
    .filter((paragraph) => paragraph !== '')
    .join('\n\n');
};

interface Identified {
  readonly id: string;
}

const byId = (left: Identified, right: Identified): number => left.id.localeCompare(right.id, 'en');

const vocabularyOf = (index: BookIndex, concepts: readonly ConceptRecord[]): readonly string[] =>
  concepts.length === 0
    ? []
    : [
        '## Vocabulary',
        ...concepts
          .toSorted((left, right) =>
            (left.preferred ?? left.id).localeCompare(right.preferred ?? right.id, 'en'),
          )
          .map((concept) => conceptMarkdownOf(index, concept)),
      ];

interface PageText {
  readonly body: readonly string[];
  readonly description: string;
  readonly title: string;
}

// Why: a page's file keeps the folders of its chapter, so the sidebar nests a slice in its chapter; it is served at its
// address.
const writtenPageOf = (
  {
    address,
    path,
  }: Pick<BookPage, 'path'> & {
    readonly address: string;
  },
  { body, description, title }: PageText,
): BookPage => ({
  description,
  markdown: `${[
    `# ${title}`,
    `> ${description}`,
    ...body,
  ].join('\n\n')}\n`,
  path,
  slugs: address.split(PATH_SEPARATOR),
  title,
});

const childrenOf = (index: BookIndex, parent: string | undefined, layer: Layer): ChapterRecord[] =>
  index.book.read.chapters
    .filter((chapter) => chapter.parent === parent && chapter.layer === layer)
    .toSorted(byId);

const rulesIn = (index: BookIndex, chapter: string): readonly RuleRecord[] =>
  index.book.read.rules.filter((rule) => rule.place.chapter === chapter);

const chapterListOf = (index: BookIndex, chapters: readonly ChapterRecord[], depth = 0): string[] =>
  chapters.flatMap((chapter) => [
    `${ITEM_INDENT.repeat(depth)}- ${chapterLinkOf(index, chapter.id)}: ${pluralOf(rulesIn(index, chapter.id).length, 'rule')}`,
    ...chapterListOf(index, childrenOf(index, chapter.id, chapter.layer), depth + 1),
  ]);

const listOf = (heading: string, items: readonly string[]): readonly string[] =>
  items.length === 0
    ? []
    : [
        `## ${heading}`,
        items.join('\n'),
      ];

// Why: a chapter with slices is a folder: its index holds the chapter's own records, and each slice is a page of its
// rules; a chapter with none, or with chapters inside, needs the folder for them too.
const chapterPagesOf = (index: BookIndex, chapter: ChapterRecord): BookPage[] => {
  const placeIn = (slice: string | undefined): string =>
    pageOfPlace(index, {
      chapter: chapter.id,
      slice,
    });
  const rules = rulesIn(index, chapter.id);
  const concepts = index.book.read.concepts.filter(
    (concept) => concept.place.chapter === chapter.id,
  );
  const rulesOf = (slice: string): readonly RuleRecord[] =>
    rules.filter((rule) => rule.place.slice === slice);
  const conceptsOf = (slice: string | undefined): readonly ConceptRecord[] =>
    concepts.filter((concept) => concept.place.slice === slice);
  const slices = [
    ...new Set(
      [
        ...rules,
        ...concepts,
      ].flatMap((record) => record.place.slice ?? []),
    ),
  ].toSorted();
  const children = childrenOf(index, chapter.id, chapter.layer);
  const requires = chapter.requires.map((required) => chapterLinkOf(index, required));
  const isCore = chapter.layer === Layer.Core;

  return [
    writtenPageOf(
      {
        address: placeIn(undefined),
        path: `${placeIn(undefined)}${slices.length === 0 && children.length === 0 ? '' : `${PATH_SEPARATOR}${INDEX_PAGE}`}${MARKDOWN_EXTENSION}`,
      },
      {
        body: [
          ...(requires.length === 0
            ? []
            : [
                `Requires ${requires.join(', ')}.`,
              ]),
          ...listOf(
            'Slices',
            slices.map(
              (slice) =>
                `- [${sliceTitleOf(slice)}](${addressOf(index, placeIn(slice))}): ${pluralOf(rulesOf(slice).length, 'rule')}`,
            ),
          ),
          ...listOf('Chapters', chapterListOf(index, children)),
          ...vocabularyOf(index, conceptsOf(undefined)),
        ],
        description: isCore
          ? `The chapter every program holds: ${pluralOf(rules.length, 'rule')}.`
          : `${pluralOf(rules.length, 'rule')} of the ${chapter.layer} layer.`,
        title: isCore ? sentenceCase(chapter.layer) : chapter.id,
      },
    ),
    ...slices.map((slice) =>
      writtenPageOf(
        {
          address: placeIn(slice),
          path: `${placeIn(undefined)}${PATH_SEPARATOR}${slice}${MARKDOWN_EXTENSION}`,
        },
        {
          body: [
            ...rulesOf(slice)
              .toSorted(byId)
              .map((rule) => ruleMarkdownOf(index, rule)),
            ...vocabularyOf(index, conceptsOf(slice)),
          ],
          description: `The ${slice.slice(SLICE_MARK.length)} slice of ${chapter.id}: ${pluralOf(rulesOf(slice).length, 'rule')}.`,
          title: sliceTitleOf(slice),
        },
      ),
    ),
  ];
};

const layerPageOf = (index: BookIndex, layer: Layer): BookPage =>
  writtenPageOf(
    {
      address: layer,
      path: `${layer}${PATH_SEPARATOR}${INDEX_PAGE}${MARKDOWN_EXTENSION}`,
    },
    {
      body: [
        chapterListOf(index, childrenOf(index, undefined, layer)).join('\n'),
      ],
      description: `The chapters of the ${layer} layer.`,
      title: sentenceCase(layer),
    },
  );

const bookPagesOf = (book: SiteBook, baseUrl: string): readonly BookPage[] => {
  const index = indexOf(book, baseUrl);
  const layers = [
    ...new Set(book.read.chapters.map((chapter) => chapter.layer)),
  ];

  return [
    ...layers.filter((layer) => layer !== Layer.Core).map((layer) => layerPageOf(index, layer)),
    ...book.read.chapters.flatMap((chapter) => chapterPagesOf(index, chapter)),
  ];
};

const bookTermsOf = (book: SiteBook, baseUrl: string): readonly BookTerm[] => {
  const index = indexOf(book, baseUrl);

  return book.read.concepts
    .map((concept) => {
      const genus = index.genera.get(concept.kindOf);

      return {
        address: addressOf(index, pageOfPlace(index, concept.place), concept.id),
        admitted: concept.admitted,
        definition: concept.definition ?? '',
        kindOf: genus?.preferred ?? concept.kindOf ?? '',
        place:
          concept.place.slice === undefined
            ? concept.place.chapter
            : `${concept.place.chapter}:${concept.place.slice.slice(SLICE_MARK.length)}`,
        preferred: concept.preferred ?? concept.id,
      };
    })
    .toSorted((left, right) => left.preferred.localeCompare(right.preferred, 'en'));
};

export type { BookPage, BookTerm };
export { bookPagesOf, bookTermsOf };
