import type { FormatTextSuiteInput } from './format-text.suite';

/** Each format's text of the suite's tree, and the texts it reads otherwise, the same for its fake and its adapter. */
const FORMAT_CASES = {
  json: {
    reads: [
      {
        condition: 'when the text is no JSON',
        read: {
          isParsed: false,
        },
        text: '{',
      },
      {
        condition: 'when the text is empty',
        read: {
          isParsed: true,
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
          isParsed: false,
        },
        text: 'a = ',
      },
      {
        condition: 'when the text is empty',
        read: {
          isParsed: true,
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
          isParsed: false,
        },
        text: 'a: [',
      },
      {
        condition: 'when the text holds comments alone',
        read: {
          isParsed: true,
          tree: new Map(),
        },
        text: '# nothing yet\n',
      },
    ],
    text: 'a: 1\nl:\n  - x\n  - n: true\n',
  },
} as const satisfies Record<string, Pick<FormatTextSuiteInput, 'reads' | 'text'>>;

export { FORMAT_CASES };
