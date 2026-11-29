import { FindingCode } from '../../finding/value-objects';

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n/;
const WHY_HEADING = /^## Why[ \t]*$/m;
const EXAMPLES_HEADING = /^## Examples[ \t]*$/m;
const FENCE = /^[ \t]*(```|~~~)/m;

interface RuleFileParts {
  readonly examples: string;
  readonly frontMatter: string | undefined;
  readonly problems: readonly Problem[];
  readonly statement: string;
  readonly why: string;
}

const trimSection = (text: string): string => text.replace(/^\n+/, '').trimEnd();

/** A section of a rule file, each member's value the heading it is written under and the code a finding names it by. */
enum RuleSection {
  Examples = 'Examples',
  Why = 'Why',
}

interface Problem {
  readonly code: FindingCode;
  readonly detail: readonly string[];
}

const problemOf = (code: FindingCode, detail: readonly string[] = []): Problem => ({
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

// Why: the Examples of a rule are its fenced blocks, so Examples without one is empty, whatever prose it holds.
const listSectionProblems = (sections: Sections): readonly Problem[] => [
  ...(sections.whyAt === undefined
    ? [
        problemOf(FindingCode.MissingSection, [
          RuleSection.Why,
        ]),
      ]
    : []),
  ...(sections.examplesAt === undefined
    ? [
        problemOf(FindingCode.MissingSection, [
          RuleSection.Examples,
        ]),
      ]
    : []),
  ...(sections.whyAt !== undefined && sections.why.trim() === ''
    ? [
        problemOf(FindingCode.EmptySection, [
          RuleSection.Why,
        ]),
      ]
    : []),
  ...(sections.examplesAt !== undefined && !FENCE.test(sections.examples)
    ? [
        problemOf(FindingCode.EmptySection, [
          RuleSection.Examples,
        ]),
      ]
    : []),
];

const cutBody = (body: string): BodyCut => {
  const whyAt = WHY_HEADING.exec(body) ?? undefined;
  // Why: an Examples heading counts only past the Why, so it is sought in what follows the Why.
  const rest = whyAt === undefined ? body : body.slice(whyAt.index + whyAt[0].length);
  const examplesAt = EXAMPLES_HEADING.exec(rest) ?? undefined;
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
        problemOf(FindingCode.NoFrontMatter),
      ],
      statement: '',
      why: '',
    };
  }

  const problems: Problem[] = [];
  const after = text.slice(front[0].length);

  if (!after.startsWith('\n')) {
    problems.push(problemOf(FindingCode.NoBlankLine));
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
