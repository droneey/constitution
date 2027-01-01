import { FindingCode } from '../../finding/value-objects';

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n/;
const FENCE = /^[ \t]*(```|~~~)/m;

interface RuleFileParts {
  readonly examples: string;
  readonly frontMatter: string | undefined;
  readonly problems: readonly Problem[];
  readonly statement: string;
  readonly why: string;
}

const trimSection = (text: string): string => text.replace(/^\n+/, '').trimEnd();

/**
 * A section of a rule file,
 * each member's value the heading it is written under and the code a finding names it by.
 */
enum RuleSection {
  Examples = 'Examples',
  Why = 'Why',
}

const createHeadingPattern = (section: RuleSection): RegExp =>
  new RegExp(String.raw`^## ${section}[ \t]*$`, 'm');

const whyHeading = createHeadingPattern(RuleSection.Why);
const examplesHeading = createHeadingPattern(RuleSection.Examples);

interface Problem {
  readonly code: FindingCode;
  readonly detail: readonly string[];
}

const createProblem = (code: FindingCode, detail: readonly string[] = []): Problem => ({
  code,
  detail,
});

interface BodyCut {
  readonly examples: string;
  readonly problems: readonly Problem[];
  readonly statement: string;
  readonly why: string;
}

interface Sections {
  readonly examples: string;
  readonly examplesAt: RegExpExecArray | undefined;
  readonly why: string;
  readonly whyAt: RegExpExecArray | undefined;
}

const listSectionProblems = (sections: Sections): readonly Problem[] => [
  ...(sections.whyAt === undefined
    ? [
        createProblem(FindingCode.MissingSection, [
          RuleSection.Why,
        ]),
      ]
    : []),
  ...(sections.examplesAt === undefined
    ? [
        createProblem(FindingCode.MissingSection, [
          RuleSection.Examples,
        ]),
      ]
    : []),
  ...(sections.whyAt !== undefined && sections.why.trim() === ''
    ? [
        createProblem(FindingCode.EmptySection, [
          RuleSection.Why,
        ]),
      ]
    : []),
  ...(sections.examplesAt !== undefined && !FENCE.test(sections.examples)
    ? [
        createProblem(FindingCode.EmptySection, [
          RuleSection.Examples,
        ]),
      ]
    : []),
];

const cutBody = (body: string): BodyCut => {
  const whyAt = whyHeading.exec(body) ?? undefined;
  const rest = whyAt === undefined ? body : body.slice(whyAt.index + whyAt[0].length);
  const examplesAt = examplesHeading.exec(rest) ?? undefined;
  const why = whyAt === undefined ? '' : rest.slice(0, examplesAt?.index);
  const examples =
    examplesAt === undefined ? '' : rest.slice(examplesAt.index + examplesAt[0].length);

  return {
    examples,
    problems: listSectionProblems({
      examples,
      examplesAt,
      why,
      whyAt,
    }),
    statement: body.slice(0, whyAt?.index ?? examplesAt?.index),
    why,
  };
};

const cutRuleFile = (text: string): RuleFileParts => {
  const front = FRONT_MATTER.exec(text);

  if (front === null) {
    return {
      examples: '',
      frontMatter: undefined,
      problems: [
        createProblem(FindingCode.NoFrontMatter),
      ],
      statement: '',
      why: '',
    };
  }

  const problems: Problem[] = [];
  const after = text.slice(front[0].length);

  if (!after.startsWith('\n')) {
    problems.push(createProblem(FindingCode.NoBlankLine));
  }

  const cut = cutBody(after);

  return {
    examples: trimSection(cut.examples),
    frontMatter: front[1],
    problems: [
      ...problems,
      ...cut.problems,
    ],
    statement: trimSection(cut.statement),
    why: trimSection(cut.why),
  };
};

export type { RuleFileParts };
export { cutRuleFile, RuleSection };
