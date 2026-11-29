import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../domain/shared/value-objects';
import { EditKind, Edit as Edits } from '../../../domain/shared/value-objects';
import type { FormatText, Parsed } from '../../../domain/splice/value-objects';
import { Splice } from '../../../domain/splice/value-objects';

/** A text a case reads, and what it reads as. */
interface ReadCase {
  readonly condition: string;
  readonly read: Parsed;
  readonly text: string;
}

/** The suite's input: its name, the format it checks, the format's text of the suite's tree, and its own reads. */
interface FormatTextSuiteInput {
  readonly formatText: FormatText;
  readonly name: string;
  readonly reads: readonly ReadCase[];
  readonly text: string;
}

/** The tree every format's text of a suite holds: a number, and a list of a text and a map. */
const suiteTree: YamlValue = new Map<string, YamlValue>([
  [
    'a',
    1,
  ],
  [
    'l',
    [
      'x',
      new Map([
        [
          'n',
          true,
        ],
      ]),
    ],
  ],
]);

const edit: Edit = {
  kind: EditKind.Set,
  path: [
    {
      k: 'a',
    },
  ],
  value: 2,
};

// Why: a splice either keeps every byte it does not own and reads as the edited tree, or refuses by the edit's leaf.
const spliceAndRead = ({ formatText, text }: FormatTextSuiteInput): unknown => {
  const spliced = Splice.run(formatText, {
    edits: [
      edit,
    ],
    target: Edits.apply(suiteTree, edit),
    text,
  });

  return spliced.isSpliced ? formatText.parse(spliced.text) : spliced.leaf;
};

const expectedOf = ({ formatText, text }: FormatTextSuiteInput): unknown =>
  formatText.spliceEdit({
    edit,
    text,
  }).isSpliced
    ? {
        isParsed: true,
        tree: Edits.apply(suiteTree, edit),
      }
    : Edits.leafOf(edit);

const roundTrip = (formatText: FormatText): unknown => {
  const rendered = formatText.render(suiteTree);

  return rendered.isRendered ? formatText.parse(rendered.text) : undefined;
};

/** Runs the contract every format behind a port keeps: YAML's, JSON's and TOML's. */
const runFormatTextSuite = (input: FormatTextSuiteInput): void => {
  describe(input.name, () => {
    it('should read back the tree it writes when a tree is written', () => {
      // Act
      const read = roundTrip(input.formatText);

      // Assert
      expect(read).toStrictEqual({
        isParsed: true,
        tree: suiteTree,
      });
    });

    it('should read the suite tree when its text holds it', () => {
      // Act
      const read = input.formatText.parse(input.text);

      // Assert
      expect(read).toStrictEqual({
        isParsed: true,
        tree: suiteTree,
      });
    });

    it.each<ReadCase>(input.reads)('should read the text $condition', ({ read, text }) => {
      // Act
      const parsed = input.formatText.parse(text);

      // Assert
      expect(parsed).toStrictEqual(read);
    });

    it('should splice an edit into the tree it makes, or refuse it by its leaf, when a value is set', () => {
      // Act
      const read = spliceAndRead(input);

      // Assert
      expect(read).toStrictEqual(expectedOf(input));
    });
  });
};

export type { FormatTextSuiteInput };
export { runFormatTextSuite };
