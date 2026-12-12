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

import { MARKDOWN_EXTENSION, PATH_SEPARATOR } from '../domain/shared/constants';
import type { SiteBook } from './book.adapter';
import { formatBookPage } from './book-paths.adapter';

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

const convertToSentenceCase = (word: string): string =>
  `${word.charAt(0).toUpperCase()}${word.slice(1)}`;

const formatSliceTitle = (slice: string): string =>
  convertToSentenceCase(slice.slice(SLICE_MARK.length));

const formatPlural = (count: number, noun: string): string =>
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
const collectChain = (
  chapters: ReadonlyMap<string | undefined, ChapterRecord>,
  chapter: ChapterRecord,
): readonly string[] => {
  const parent = chapters.get(chapter.parent);

  return chapter.layer === Layer.Core
    ? []
    : [
        ...(parent === undefined ? [] : collectChain(chapters, parent)),
        chapter.id,
      ];
};

const buildIndex = (book: SiteBook, baseUrl: string): BookIndex => {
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
        collectChain(chapters, chapter),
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

const formatPlacePage = (index: BookIndex, { chapter, slice }: Place): string =>
  // Stryker disable next-line StringLiteral,ArrayDeclaration: a read book places every record in a chapter it holds
  formatBookPage(index.layers.get(chapter) ?? '', index.chains.get(chapter) ?? [], slice);

const formatAddress = (index: BookIndex, page: string, anchor = ''): string =>
  `${index.baseUrl}${PATH_SEPARATOR}${page}${anchor === '' ? '' : `#${anchor}`}`;

const formatRecordLink = (
  index: BookIndex,
  record: {
    readonly id: string;
    readonly place: Place;
  },
  text: string,
): string => `[${text}](${formatAddress(index, formatPlacePage(index, record.place), record.id)})`;

const formatChapterLink = (index: BookIndex, chapter: Place['chapter']): string =>
  `[\`${chapter}\`](${formatAddress(
    index,
    formatPlacePage(index, {
      chapter,
      slice: undefined,
    }),
  )})`;

const formatValueText = (setting: Value): string => {
  switch (setting.kind) {
    case ValueKind.List:
      return setting.items.join(', ');
    case ValueKind.Number:
      return String(setting.number);
    case ValueKind.Text:
      return setting.text;
  }
};

const formatInForceText = (inForce: ValuesInForce, parameter: string): string => {
  const written =
    inForce.status === ParameterStatus.Known ? inForce.values.map(formatValueText) : [];

  return written.length === 0 ? `\${parameter.${parameter}}` : written.join(', ');
};

const formatInlineText = (part: InlinePart): string =>
  part.kind === PartKind.Parameter ? formatInForceText(part.inForce, part.parameter) : part.text;

const formatPartText = (index: BookIndex, part: StatementPart): string => {
  switch (part.kind) {
    case PartKind.Code:
      return `\`${part.parts.map(formatInlineText).join('')}\``;
    case PartKind.Parameter:
      return `\`${formatInlineText(part)}\``;
    case PartKind.Term: {
      const [concept] = part.concepts.flatMap((id) => index.concepts.get(id) ?? []);

      return concept === undefined
        ? `**${part.written}**`
        : formatRecordLink(index, concept, `**${part.written}**`);
    }
    case PartKind.Text:
      return part.text;
  }
};

const formatStatementText = (index: BookIndex, rule: RuleRecord): string => {
  const statement = index.statements.get(rule.id);

  if (statement?.status !== StatementStatus.Read) {
    return rule.statement;
  }

  const demand = statement.demand.map((part) => formatPartText(index, part)).join('');

  return statement.exempt === undefined
    ? demand
    : `${demand}Exempt: ${statement.exempt.map((part) => formatPartText(index, part)).join('')}`;
};

const renderRuleMarkdown = (index: BookIndex, rule: RuleRecord): string => {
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
          `tightens ${tightened === undefined ? `\`${rule.tightens}\`` : formatRecordLink(index, tightened, `\`${tightened.id}\``)}`,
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
    formatStatementText(index, rule),
    '#### Why',
    rule.why,
    '#### Examples',
    rule.examples,
  ].join('\n\n');
};

const renderConceptMarkdown = (index: BookIndex, concept: ConceptRecord): string => {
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
          `Kind of ${formatRecordLink(index, genus, genus.preferred ?? genus.id)}.`,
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

const compareById = (left: Identified, right: Identified): number =>
  left.id.localeCompare(right.id, 'en');

const listVocabulary = (index: BookIndex, concepts: readonly ConceptRecord[]): readonly string[] =>
  concepts.length === 0
    ? []
    : [
        '## Vocabulary',
        ...concepts
          .toSorted((left, right) =>
            (left.preferred ?? left.id).localeCompare(right.preferred ?? right.id, 'en'),
          )
          .map((concept) => renderConceptMarkdown(index, concept)),
      ];

interface PageText {
  readonly body: readonly string[];
  readonly description: string;
  readonly title: string;
}

// Why: a page's file keeps the folders of its chapter, so the sidebar nests a slice in its chapter;
// it is served at its address.
const createWrittenPage = (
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

const listChildren = (
  index: BookIndex,
  parent: string | undefined,
  layer: Layer,
): ChapterRecord[] =>
  index.book.read.chapters
    .filter((chapter) => chapter.parent === parent && chapter.layer === layer)
    .toSorted(compareById);

const listRulesIn = (index: BookIndex, chapter: string): readonly RuleRecord[] =>
  index.book.read.rules.filter((rule) => rule.place.chapter === chapter);

const listChapters = (index: BookIndex, chapters: readonly ChapterRecord[], depth = 0): string[] =>
  chapters.flatMap((chapter) => [
    `${ITEM_INDENT.repeat(depth)}- ${formatChapterLink(index, chapter.id)}: ${formatPlural(listRulesIn(index, chapter.id).length, 'rule')}`,
    ...listChapters(index, listChildren(index, chapter.id, chapter.layer), depth + 1),
  ]);

const formatSection = (heading: string, items: readonly string[]): readonly string[] =>
  items.length === 0
    ? []
    : [
        `## ${heading}`,
        items.join('\n'),
      ];

// Why: a chapter with slices is a folder: its index holds the chapter's own records,
// and each slice is a page of its rules; a chapter with none, or with chapters inside,
// needs the folder for them too.
const buildChapterPages = (index: BookIndex, chapter: ChapterRecord): BookPage[] => {
  const formatPlace = (slice: string | undefined): string =>
    formatPlacePage(index, {
      chapter: chapter.id,
      slice,
    });
  const rules = listRulesIn(index, chapter.id);
  const concepts = index.book.read.concepts.filter(
    (concept) => concept.place.chapter === chapter.id,
  );
  const listSliceRules = (slice: string): readonly RuleRecord[] =>
    rules.filter((rule) => rule.place.slice === slice);
  const listSliceConcepts = (slice: string | undefined): readonly ConceptRecord[] =>
    concepts.filter((concept) => concept.place.slice === slice);
  const slices = [
    ...new Set(
      [
        ...rules,
        ...concepts,
      ].flatMap((record) => record.place.slice ?? []),
    ),
  ].toSorted();
  const children = listChildren(index, chapter.id, chapter.layer);
  const requires = chapter.requires.map((required) => formatChapterLink(index, required));
  const isCore = chapter.layer === Layer.Core;

  return [
    createWrittenPage(
      {
        address: formatPlace(undefined),
        path: `${formatPlace(undefined)}${slices.length === 0 && children.length === 0 ? '' : `${PATH_SEPARATOR}${INDEX_PAGE}`}${MARKDOWN_EXTENSION}`,
      },
      {
        body: [
          ...(requires.length === 0
            ? []
            : [
                `Requires ${requires.join(', ')}.`,
              ]),
          ...formatSection(
            'Slices',
            slices.map(
              (slice) =>
                `- [${formatSliceTitle(slice)}](${formatAddress(index, formatPlace(slice))}): ${formatPlural(listSliceRules(slice).length, 'rule')}`,
            ),
          ),
          ...formatSection('Chapters', listChapters(index, children)),
          ...listVocabulary(index, listSliceConcepts(undefined)),
        ],
        description: isCore
          ? `The chapter every program holds: ${formatPlural(rules.length, 'rule')}.`
          : `${formatPlural(rules.length, 'rule')} of the ${chapter.layer} layer.`,
        title: isCore ? convertToSentenceCase(chapter.layer) : chapter.id,
      },
    ),
    ...slices.map((slice) =>
      createWrittenPage(
        {
          address: formatPlace(slice),
          path: `${formatPlace(undefined)}${PATH_SEPARATOR}${slice}${MARKDOWN_EXTENSION}`,
        },
        {
          body: [
            ...listSliceRules(slice)
              .toSorted(compareById)
              .map((rule) => renderRuleMarkdown(index, rule)),
            ...listVocabulary(index, listSliceConcepts(slice)),
          ],
          description: `The ${slice.slice(SLICE_MARK.length)} slice of ${chapter.id}: ${formatPlural(listSliceRules(slice).length, 'rule')}.`,
          title: formatSliceTitle(slice),
        },
      ),
    ),
  ];
};

const buildLayerPage = (index: BookIndex, layer: Layer): BookPage =>
  createWrittenPage(
    {
      address: layer,
      path: `${layer}${PATH_SEPARATOR}${INDEX_PAGE}${MARKDOWN_EXTENSION}`,
    },
    {
      body: [
        listChapters(index, listChildren(index, undefined, layer)).join('\n'),
      ],
      description: `The chapters of the ${layer} layer.`,
      title: convertToSentenceCase(layer),
    },
  );

const buildBookPages = (book: SiteBook, baseUrl: string): readonly BookPage[] => {
  const index = buildIndex(book, baseUrl);
  const layers = [
    ...new Set(book.read.chapters.map((chapter) => chapter.layer)),
  ];

  return [
    ...layers.filter((layer) => layer !== Layer.Core).map((layer) => buildLayerPage(index, layer)),
    ...book.read.chapters.flatMap((chapter) => buildChapterPages(index, chapter)),
  ];
};

const buildBookTerms = (book: SiteBook, baseUrl: string): readonly BookTerm[] => {
  const index = buildIndex(book, baseUrl);

  return book.read.concepts
    .map((concept) => {
      const genus = index.genera.get(concept.kindOf);

      return {
        address: formatAddress(index, formatPlacePage(index, concept.place), concept.id),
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
export { buildBookPages, buildBookTerms };
