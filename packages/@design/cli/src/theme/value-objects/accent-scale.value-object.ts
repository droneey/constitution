import type { Brand } from '../../shared';
import { MalformedAccentError } from '../errors';

type HexColour = Brand<string, 'HexColour'>;

/**
 * An app's own accent. Read it from the app's brand file once with `create`, and pass it to
 * `createTheme` or `ThemeProvider` as `accent`; `checkIsAccentScale` tells whether a value is one.
 */
type AccentScale = Brand<Readonly<Record<string, HexColour>>, 'AccentScale'>;

const SCALE_KEYS = [
  'color',
  'brand',
] as const;

const stepsPath = SCALE_KEYS.join('.');

const GROUP_PROPERTY_PREFIX = '$';

const HEX_COLOUR = /^#[\da-f]{6}$/iu;

type Step = readonly [
  name: string,
  token: unknown,
];

type ColourStep = readonly [
  name: string,
  token: {
    readonly $value: {
      readonly hex?: HexColour;
    };
  },
];

const checkIsRecord = (candidate: unknown): candidate is Readonly<Record<string, unknown>> =>
  typeof candidate === 'object' && candidate !== null && !Array.isArray(candidate);

const checkIsHexColour = (candidate: unknown): candidate is HexColour =>
  typeof candidate === 'string' && HEX_COLOUR.test(candidate);

const selectSteps = (brandFile: unknown): readonly Step[] | undefined => {
  const steps = SCALE_KEYS.reduce<unknown>(
    (group, key) => (checkIsRecord(group) ? group[key] : undefined),
    brandFile,
  );

  return checkIsRecord(steps)
    ? Object.entries(steps).filter(([name]) => !name.startsWith(GROUP_PROPERTY_PREFIX))
    : undefined;
};

const checkIsColourStep = (step: Step): step is ColourStep => {
  const [, token] = step;
  const colour = checkIsRecord(token) ? token.$value : undefined;

  return checkIsRecord(colour) && (colour.hex === undefined || checkIsHexColour(colour.hex));
};

// Why: no prototype, since the step names are the file's own.
const createScale = (steps: readonly ColourStep[]): Readonly<Record<string, HexColour>> => {
  const scale: Record<string, HexColour> = Object.create(null);

  for (const [name, token] of steps) {
    if (token.$value.hex !== undefined) {
      scale[name] = token.$value.hex;
    }
  }

  return scale;
};

const checkIsAccentScale = (candidate: unknown): candidate is AccentScale =>
  checkIsRecord(candidate) && Object.values(candidate).every(checkIsHexColour);

/**
 * Reads the scale under `color.brand` of a brand file, as the W3C Design Tokens format writes it. A
 * step whose colour gives no sRGB `hex` is left out, so the default's step stands in for it.
 *
 * @throws {MalformedAccentError} When the file holds no scale, or a step holds no colour or one
 * whose `hex` is no `#rrggbb`.
 */
const create = (brandFile: unknown): AccentScale => {
  const steps = selectSteps(brandFile);

  if (steps === undefined) {
    throw new MalformedAccentError([
      stepsPath,
    ]);
  }

  const malformedPaths = steps
    .filter((step) => !checkIsColourStep(step))
    .map(([name]) => `${stepsPath}.${name}`);
  const scale = createScale(steps.filter(checkIsColourStep));

  // Stryker disable next-line ConditionalExpression: a scale of checked colours always passes checkIsAccentScale, which only brands it here
  if (malformedPaths.length > 0 || !checkIsAccentScale(scale)) {
    throw new MalformedAccentError(malformedPaths);
  }

  return scale;
};

const AccentScale = {
  create,
  checkIsAccentScale,
} as const;

export { AccentScale };
