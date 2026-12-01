import { ParseStatus } from '../../../domain/splice/value-objects';
import type { FormatTextSuiteInput } from './format-text.suite';

const FORMAT_CASES = {
  json: {
    reads: [
      {
        condition: 'when the text is no JSON',
        read: {
          status: ParseStatus.Unparsed,
        },
        text: '{',
      },
      {
        condition: 'when the text is empty',
        read: {
          status: ParseStatus.Parsed,
          tree: new Map(),
        },
        text: ' \n',
      },
    ],
    text: '{\n  "a": 1,\n  "l": ["x", {"n": true}]\n}\n',
  },
  toml: {
    reads: [
      {
        condition: 'when the text is no TOML',
        read: {
          status: ParseStatus.Unparsed,
        },
        text: 'a = ',
      },
      {
        condition: 'when the text is empty',
        read: {
          status: ParseStatus.Parsed,
          tree: new Map(),
        },
        text: '',
      },
    ],
    text: 'a = 1\nl = ["x", { n = true }]\n',
  },
  yaml: {
    reads: [
      {
        condition: 'when the text is no YAML',
        read: {
          status: ParseStatus.Unparsed,
        },
        text: 'a: [',
      },
      {
        condition: 'when the text holds comments alone',
        read: {
          status: ParseStatus.Parsed,
          tree: new Map(),
        },
        text: '# nothing yet\n',
      },
    ],
    text: 'a: 1\nl:\n  - x\n  - n: true\n',
  },
} as const satisfies Record<string, Pick<FormatTextSuiteInput, 'reads' | 'text'>>;

export { FORMAT_CASES };
