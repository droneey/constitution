// Why: the tokens that can start a construct: an escape, a class, a group's opening and a possessive quantifier; any
// other character is stepped over, and `matchAll` steps past every match, so the read always ends.
const TOKEN =
  /\\(?<anchor>[AZz])|\\.|\[\^?\]?(?:\\.|[^\\\]])*\]?|\(\?(?:i?:|=|!|<=|<!)?|(?<possessive>(?:[*+?]|\{\d+(?:,\d*)?\})\+)/gs;

const FLAGS = /^[a-zA-Z-]*[:)]/;
const GROUP_OPENING = '(?';

// Why: a group the core does not read is named by its flags, or else by the one character after its `(?`.
const writeGroup = (rest: string): string =>
  `${GROUP_OPENING}${FLAGS.exec(rest)?.[0] ?? rest.charAt(0)}`;

const readOutside = (token: RegExpExecArray): readonly string[] => {
  const { anchor, possessive } = token.groups ?? {};

  if (anchor !== undefined) {
    return [
      `\\${anchor}`,
    ];
  }

  if (possessive !== undefined) {
    return [
      possessive,
    ];
  }

  return token[0] === GROUP_OPENING
    ? [
        writeGroup(token.input.slice(token.index + GROUP_OPENING.length)),
      ]
    : [];
};

// Why: the regex core is what ECMAScript, Python, PCRE, Java and .NET all read alike, so a marker's regex means one thing in every engine.
const listOutsideCore = (pattern: string): readonly string[] => [
  ...new Set(
    [
      ...pattern.matchAll(TOKEN),
    ].flatMap(readOutside),
  ),
];

export { listOutsideCore };
