import { MalformedBrandError } from '../errors';
import type { Badge, Hues } from '../types';

// Why: neutral, the greys of the base, is an accent with no hues.
interface Brand {
  readonly accent: Hues | undefined;
  readonly badges: readonly Badge[];
  readonly motif: string;
  readonly tagline: string;
  readonly wordmark: readonly string[];
}

const VERSION = 1;
const NEUTRAL = 'neutral';
const FULL_TURN_DEGREES = 360;
const BADGE_NAME = /^[a-z\d]+(?:-[a-z\d]+)*$/u;
// Why: a badge is as wide as its text, which the renderer measures in the font it ships.
const PRINTABLE_TEXT = /^[ -~]+$/u;
const knownKeys: ReadonlySet<string> = new Set([
  'version',
  'wordmark',
  'tagline',
  'accent',
  'motif',
  'badges',
]);

type Fields = Readonly<Record<string, unknown>>;

const checkIsRecord = (raw: unknown): raw is Fields =>
  typeof raw === 'object' && raw !== null && !Array.isArray(raw);

const checkIsText = (raw: unknown): raw is string =>
  typeof raw === 'string' && raw.trim().length > 0;

const checkIsBadgeText = (raw: unknown): raw is string =>
  typeof raw === 'string' && PRINTABLE_TEXT.test(raw);

const checkIsHue = (raw: unknown): raw is number =>
  typeof raw === 'number' && raw >= 0 && raw <= FULL_TURN_DEGREES;

const checkIsHues = (raw: unknown): raw is Hues =>
  checkIsRecord(raw) && Object.keys(raw).length === 2 && checkIsHue(raw.from) && checkIsHue(raw.to);

const checkIsWordmark = (raw: unknown): raw is readonly string[] =>
  Array.isArray(raw) && raw.length > 0 && raw.every(checkIsText);

const checkIsBadge = (raw: unknown): boolean =>
  checkIsRecord(raw) &&
  Object.keys(raw).length === 2 &&
  (raw.label === null || checkIsBadgeText(raw.label)) &&
  checkIsBadgeText(raw.value);

const listBadgeProblems = (badges: unknown): readonly string[] => {
  if (badges === undefined) {
    return [];
  }

  if (!checkIsRecord(badges)) {
    return [
      'badges',
    ];
  }

  return Object.entries(badges)
    .filter(([name, badge]) => !(BADGE_NAME.test(name) && checkIsBadge(badge)))
    .map(([name]) => `badges.${name}`);
};

const listProblems = (fields: Fields): readonly string[] => [
  ...Object.keys(fields).filter((key) => !knownKeys.has(key)),
  ...(fields.version === VERSION
    ? []
    : [
        'version',
      ]),
  ...(checkIsWordmark(fields.wordmark)
    ? []
    : [
        'wordmark',
      ]),
  ...(checkIsText(fields.tagline)
    ? []
    : [
        'tagline',
      ]),
  ...(fields.accent === NEUTRAL || checkIsHues(fields.accent)
    ? []
    : [
        'accent',
      ]),
  ...(checkIsText(fields.motif)
    ? []
    : [
        'motif',
      ]),
  ...listBadgeProblems(fields.badges),
];

interface BadgeFields {
  readonly label: unknown;
  readonly value: string;
}

interface BrandFields extends Fields {
  readonly accent: Hues | typeof NEUTRAL;
  readonly badges?: Readonly<Record<string, BadgeFields>>;
  readonly motif: string;
  readonly tagline: string;
  readonly wordmark: readonly string[];
}

// Why: the fields are the brand's once no problem is left; the problems are what was checked.
const checkIsBrandFields = (_fields: Fields, problems: readonly string[]): _fields is BrandFields =>
  problems.length === 0;

/**
 * @throws {MalformedBrandError} when the brand holds a field it does not know,
 * or one of the wrong shape
 */
const create = (raw: unknown): Brand => {
  const fields = checkIsRecord(raw) ? raw : {};
  const problems = checkIsRecord(raw)
    ? listProblems(fields)
    : [
        '.',
      ];

  if (!checkIsBrandFields(fields, problems)) {
    throw new MalformedBrandError(problems);
  }

  return {
    accent: fields.accent === NEUTRAL ? undefined : fields.accent,
    badges: Object.entries(fields.badges ?? {}).map(([name, badge]) => ({
      label: checkIsBadgeText(badge.label) ? badge.label : undefined,
      name,
      value: badge.value,
    })),
    motif: fields.motif.trim(),
    tagline: fields.tagline,
    wordmark: fields.wordmark,
  };
};

const Brand = {
  create,
} as const;

export { Brand };
