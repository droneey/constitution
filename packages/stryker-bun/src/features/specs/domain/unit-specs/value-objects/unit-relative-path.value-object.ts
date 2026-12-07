declare const brand: unique symbol;

type UnitRelativePath = string & {
  readonly [brand]: 'UnitRelativePath';
};

const SEPARATOR = '/';

// Why: a path through either name leaves the unit's own files: up out of its folder, or into the
// dependencies installed in it.
const foreignNames: ReadonlySet<string> = new Set([
  '..',
  'node_modules',
]);

const checkIsUnitRelativePath = (text: string): text is UnitRelativePath =>
  !(text.startsWith(SEPARATOR) || text.split(SEPARATOR).some((name) => foreignNames.has(name)));

// Why: every caller builds the text from a path inside the unit, so a refusal is a defect.
const create = (text: string): UnitRelativePath => {
  if (!checkIsUnitRelativePath(text)) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new Error('A path built from the unit’s own paths names no file of the unit');
  }

  return text;
};

const UnitRelativePath = {
  checkIs: checkIsUnitRelativePath,
  create,
};

export { UnitRelativePath };
