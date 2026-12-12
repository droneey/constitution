import { describe, expect, it } from 'bun:test';

import type { YamlValue } from '@droneey/constitution-model';

import type { Edit } from '../../../domain/shared/value-objects';
import { EditKind, Edit as Edits } from '../../../domain/shared/value-objects';
import type { FormatText, Parsed } from '../../../domain/splice/value-objects';
import {
  ParseStatus,
  RenderStatus,
  Splice,
  SpliceStatus,
} from '../../../domain/splice/value-objects';

// Why: no property cases (property-tested-where-it-pays):
// each format is pinned by the cases of its own edge forms,
// and drawing texts a format reads would need a generator
// of every TOML, JSON and YAML form these cases already name one by one.
interface ReadCase {
  readonly condition: string;
  readonly read: Parsed;
  readonly text: string;
}

interface FormatTextSuiteInput {
  readonly formatText: FormatText;
  readonly name: string;
  readonly reads: readonly ReadCase[];
  readonly text: string;
}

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

const spliceAndRead = ({ formatText, text }: FormatTextSuiteInput): unknown => {
  const spliced = Splice.run(formatText, {
    edits: [
      edit,
    ],
    target: Edits.apply(suiteTree, edit),
    text,
  });

  return spliced.status === SpliceStatus.Spliced ? formatText.parse(spliced.text) : spliced.leaf;
};

const buildExpected = ({ formatText, text }: FormatTextSuiteInput): unknown =>
  formatText.spliceEdit({
    edit,
    text,
  }).status === SpliceStatus.Spliced
    ? {
        status: ParseStatus.Parsed,
        tree: Edits.apply(suiteTree, edit),
      }
    : Edits.readLeaf(edit);

const roundTrip = (formatText: FormatText): unknown => {
  const rendered = formatText.render(suiteTree);

  return rendered.status === RenderStatus.Rendered ? formatText.parse(rendered.text) : undefined;
};

const runFormatTextSuite = (input: FormatTextSuiteInput): void => {
  describe(input.name, () => {
    it('should read back the tree it writes when a tree is written', () => {
      // Act
      const read = roundTrip(input.formatText);

      // Assert
      expect(read).toStrictEqual({
        status: ParseStatus.Parsed,
        tree: suiteTree,
      });
    });

    it('should read the suite tree when its text holds it', () => {
      // Act
      const read = input.formatText.parse(input.text);

      // Assert
      expect(read).toStrictEqual({
        status: ParseStatus.Parsed,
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
      expect(read).toStrictEqual(buildExpected(input));
    });
  });
};

export type { FormatTextSuiteInput };
export { runFormatTextSuite };
