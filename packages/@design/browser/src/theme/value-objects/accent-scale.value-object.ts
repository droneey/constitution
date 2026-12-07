import { ACCENT_TOKEN_PATH } from '../constants';
import { MalformedAccentError } from '../errors';

declare const brand: unique symbol;

type Oklch = readonly [
  lightness: number,
  chroma: number,
  hueDegrees: number,
];

/** Only `AccentScale.create` makes one, so a scale in hand has been checked. */
type AccentScale = Readonly<Record<string, Oklch>> & {
  readonly [brand]: 'AccentScale';
};

const PATH_SEPARATOR = '.';

const GROUP_PROPERTY_PREFIX = '$';

const OKLCH_SPACE = 'oklch';
const OKLCH_COMPONENTS = 3;

const checkIsRecord = (candidate: unknown): candidate is Readonly<Record<string, unknown>> =>
  typeof candidate === 'object' && candidate !== null && !Array.isArray(candidate);

const checkIsOklch = (candidate: unknown): candidate is Oklch =>
  Array.isArray(candidate) &&
  candidate.length === OKLCH_COMPONENTS &&
  candidate.every((component) => typeof component === 'number');

const STEP_NAME = /^[\da-z]+(?:-[\da-z]+)*$/u;

const checkIsStep = ([name, colour]: readonly [
  string,
  unknown,
]): boolean => STEP_NAME.test(name) && checkIsOklch(colour);

const checkIsAccentScale = (candidate: unknown): candidate is AccentScale =>
  checkIsRecord(candidate) &&
  Object.keys(candidate).length > 0 &&
  Object.entries(candidate).every(checkIsStep);

const createTokenPath = (stepNames: readonly string[]): string =>
  [
    ...ACCENT_TOKEN_PATH,
    ...stepNames,
  ].join(PATH_SEPARATOR);

const selectSteps = (brandFile: unknown): unknown =>
  ACCENT_TOKEN_PATH.reduce<unknown>(
    (node, key) => (checkIsRecord(node) ? node[key] : undefined),
    brandFile,
  );

const selectComponents = (token: unknown): unknown => {
  const colour = checkIsRecord(token) ? token.$value : undefined;

  return checkIsRecord(colour) && colour.colorSpace === OKLCH_SPACE ? colour.components : undefined;
};

/**
 * Reads the steps under `color.brand` of a value in the W3C Design Tokens format, such as an app's
 * imported `brand.tokens.json`.
 * @throws {MalformedAccentError} when `color.brand` holds no step, or a step's name is not
 * lowercase letters and digits joined by hyphens, or its value is no colour in OKLCH
 */
const create = (brandFile: unknown): AccentScale => {
  const steps = selectSteps(brandFile);
  const colours = checkIsRecord(steps)
    ? Object.fromEntries(
        Object.entries(steps)
          .filter(([name]) => !name.startsWith(GROUP_PROPERTY_PREFIX))
          .map(([name, token]) => [
            name,
            selectComponents(token),
          ]),
      )
    : {};

  if (checkIsAccentScale(colours)) {
    return colours;
  }

  const malformedPaths = Object.entries(colours)
    .filter((step) => !checkIsStep(step))
    .map(([name]) =>
      createTokenPath([
        name,
      ]),
    );

  throw new MalformedAccentError(
    malformedPaths.length > 0
      ? malformedPaths
      : [
          createTokenPath([]),
        ],
  );
};

const AccentScale = {
  create,
  checkIsAccentScale,
} as const;

export { AccentScale };
