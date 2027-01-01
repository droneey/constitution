import { escapeRegex } from '../../shared/utils';

// Why: a phrasal verb is a verb of letters and one particle;
// its `e` is cut before `-es`, `-en`, `-ed` and `-ing`.
const PHRASAL_VERB = /^(?<stem>[a-z]+?)(?<e>e?) (?<particle>up|out|off|down|back|over|away)$/;

const normalizeWord = (word: string): string => word.trim().toLowerCase().replaceAll(/\s+/g, ' ');

const pluralEndings: readonly (readonly [
  RegExp,
  string,
])[] = [
  [
    /'s$/,
    '',
  ],
  [
    /ies$/,
    'y',
  ],
  [
    /es$/,
    '',
  ],
  [
    /s$/,
    '',
  ],
];

const listSingularForms = (text: string): readonly string[] => {
  const word = normalizeWord(text);

  return [
    word,
    ...pluralEndings
      .filter(([ending]) => ending.test(word))
      .map(([ending, singular]) => word.replace(ending, singular)),
  ];
};

const joinParts = (parts: readonly string[]): string =>
  parts.map(escapeRegex).join(String.raw`\s+`);

// Why: a word with no -y or that is no phrasal verb gives the word itself for that form,
// which the first form holds.
const createWordPattern = (word: string): RegExp => {
  const joined = joinParts(word.split(' '));
  const forms = [
    `${joined}(?:s|es)?`,
    joined.replace(/y$/, 'ies'),
    escapeRegex(word).replace(
      PHRASAL_VERB,
      String.raw`(?:$<stem>$<e>(?:s|n|d)|$<stem>(?:es|en|ed|ing))\s+$<particle>`,
    ),
  ];

  return new RegExp(String.raw`(?<![\w-])(?:${forms.join('|')})(?![\w-])`, 'gi');
};

const createWholePattern = (text: string, flags = 'i'): RegExp =>
  new RegExp(String.raw`(?<![\w-])${joinParts(normalizeWord(text).split(' '))}(?![\w-])`, flags);

export { createWholePattern, createWordPattern, listSingularForms, normalizeWord };
