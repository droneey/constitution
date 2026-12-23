// Why: sets aside spec-found-from-its-units-path:
// a proof runs ast-grep over the rules the model writes from book-standard,
// too slow for the unit and mutation runs, so it lives in tests/proofs, which test:proofs runs.

import { describe, expect, it } from 'bun:test';

import { runRule } from './ast-grep-rules.fixtures';

const writeFunction = (lines: number): string =>
  `def count_orders():\n${'    total = 1\n'.repeat(lines - 1)}`;

const writeBody = (body: string): string => `def list_labels():\n    ${body}\n`;

const writeRows = (row: string): string => `${row}\n`.repeat(101);

const longTable = `{\n${writeRows("        Status.PAID: 'Paid',")}    }`;

const longList = `[\n${writeRows("        'paid',")}    ]`;

const longText = `"""\n${writeRows('    paid')}    """`;

const computedValues = [
  '(row for row in rows)',
  '(total := tax)',
  '(yield total)',
  '*rows',
  '[row for row in rows]',
  'isPaid or isSent',
  'lambda: total',
  'load()',
  'not isPaid',
  'rows[0]',
  '-total',
  'total + tax',
  'total > tax',
  'total if isPaid else tax',
  '{**labels}',
  '~0x04',
  '~flags',
  '{row for row in rows}',
  '{row: row for row in rows}',
];

const listsOfComputedValues = Object.fromEntries(
  computedValues.map((expression, place) => [
    `src/list_of_computed_values_${place}.py`,
    writeBody(`return [\n${writeRows(`        ${expression},`)}    ]`),
  ]),
);

// Why: `ast-grep test` reads no setting and no path,
// so the rules that turn on one have no cases beside the book's plugins.
describe("the standard book's ast-grep rules that turn on a setting or a path", () => {
  it.each([
    {
      allowed: {
        'scripts/orders.py': writeFunction(101),
        'src/hundred_lines.py': writeFunction(100),
        'src/table.py': writeBody(`return ${longTable}`),
        'src/table_documented_in_parts.py': writeBody(
          `(\n        'List the labels. '\n        r'Paths use C:/reports.'\n    )\n    return ${longTable}`,
        ),
        'src/table_documented.py': writeBody(`"""List the labels."""\n    return ${longTable}`),
        'src/table_in_brackets.py': writeBody(`return (\n${longTable}\n    )`),
        'src/table_then_comment.py': writeBody(`return ${longTable}\n    # the labels of a day`),
        'src/list.py': writeBody(`return ${longList}`),
        'src/list_of_signed_numbers.py': writeBody(
          `return [\n${writeRows('        -12, -1.5,')}    ]`,
        ),
        'src/set.py': writeBody(`return {\n${writeRows("        'paid',")}    }`),
        'src/text.py': writeBody(`return ${longText}`),
        'src/text_in_parts.py': writeBody(`return (\n${writeRows("        'paid'")}    )`),
        'src/tuple.py': writeBody(`return (\n${writeRows("        'paid',")}    )`),
        'src/test_orders.py': writeFunction(101),
      },
      refused: {
        ...listsOfComputedValues,
        'src/built_table.py': writeBody(`return build(${longTable})`),
        'src/assertion_before_table.py': writeBody(`assert 'paid'\n    return ${longTable}`),
        'src/call_before_table.py': writeBody(`(load())\n    return ${longTable}`),
        'src/key_before_table.py': writeBody(`labels['paid']\n    return ${longTable}`),
        'src/key_of_table.py': writeBody(`return ${longTable}['paid']`),
        'src/text_in_parts_of_values.py': writeBody(
          `return (\n${writeRows("        'paid' f'{total}'")}    )`,
        ),
        'src/built_table_in_brackets.py': writeBody(`return (build(${longTable}))`),
        'src/documentation_alone.py': writeBody(longText),
        'src/list_of_awaited_values.py': `async ${writeBody(`return [\n${writeRows('        await order,')}    ]`)}`,
        'src/text_after_documentation.py': writeBody(
          `"""List the labels."""\n    'paid'\n    return ${longTable}`,
        ),
        'src/text_of_a_value_before_table.py': writeBody(`f'{total}'\n    return ${longTable}`),
        'src/texts_before_table.py': writeBody(`'paid', 'sent'\n    return ${longTable}`),
        'src/two_tables.py': writeBody(`return ${longTable}\n    return ${longTable}`),
        'src/two_tables_and_comment.py': writeBody(
          `return ${longTable}\n    # the labels of a week\n    return ${longTable}`,
        ),
        'src/text_of_values.py': writeBody(`return f"""\n${writeRows('    {total}')}    """`),
        'src/hundred_and_one_lines.py': writeFunction(101),
        'src/work_before_table.py': writeBody(`total = 1\n    return ${longTable}`),
      },
      rule: 'function-within-its-limits',
    },
    {
      allowed: {
        'scripts/orders.py': 'total = 1\n'.repeat(501),
        'src/five_hundred_lines.py': 'total = 1\n'.repeat(500),
        'src/test_orders.py': 'total = 1\n'.repeat(501),
      },
      refused: {
        'src/five_hundred_and_one_lines.py': 'total = 1\n'.repeat(501),
      },
      rule: 'file-length-bounded',
    },
    {
      allowed: {
        'data/orders.json': '{"imports": {"#/*": "./lib/*"}}',
        'exports/package.json': '{"exports": {"./*": "./src/*"}}',
        'file/package.json': '{"imports": {"#config": "./config.ts"}}',
        'hash/package.json': '{"imports": {"#/*": "./src/*"}}',
        'nested/package.json': '{"config": {"imports": {"@/*": "./src/*"}}}',
      },
      refused: {
        'other-folder/package.json': '{"imports": {"#/*": "./lib/*"}}',
        'package.json': '{"imports": {"#/*": "./lib/*"}}',
        'other-name/package.json': '{"imports": {"#src/*": "./src/*"}}',
      },
      rule: 'hash-alias-for-the-source-root',
    },
    {
      allowed: {
        'line_above.py':
          '# Why: the stub is wrong\n# ast-grep-ignore: suppression-reason-in-a-second-comment@python\ntotal = 1  # noqa: E501\n',
        'note.py': 'total = 1  # the orders of a day\n',
        'reason.py': 'total = 1  # noqa: E501  # Why: the address is one word\n',
        'typed.py': 'total = 1  # ty: ignore[call]  # Why: the stub is wrong\n',
      },
      refused: {
        'bare.py': 'total = 1  # noqa: E501\n',
        'coverage.py': 'total = 1  # pragma: no cover\n',
        'empty.py': 'total = 1  # noqa: E501  # Why:\n',
        'linter.py': 'total = 1  # ruff: ignore[E501]\n',
        'other_checker.py': 'total = 1  # pyright: ignore[call]\n',
        'unmarked.py': 'total = 1  # type: ignore[call]  # the stub is wrong\n',
      },
      rule: 'suppression-reason-in-a-second-comment',
    },
    {
      allowed: {
        'token.ts': "const look = 'flex rounded-control';\n",
        'word.ts': "const look = 'surrounded-lg';\n",
      },
      refused: {
        'common.cts': "const look = 'flex rounded-lg';\n",
        'module.mts': "const look = 'flex rounded-lg';\n",
        'side.ts': "const look = 'hover:rounded-t-md';\n",
        'step.ts': "const look = 'flex rounded-lg';\n",
      },
      rule: 'utilities-only-from-tokens.radius-step',
    },
    {
      allowed: {
        'src/presentation/bindings/session.guard.ts': 'export const a = 1;\n',
        'src/presentation/providers/clock.providers.ts': 'export const a = 1;\n',
        'src/presentation/providers/index.ts': 'export const a = 1;\n',
        'src/presentation/providers/locale.pipe.ts': 'export const a = 1;\n',
        'src/presentation/providers/timing.interceptor.ts': 'export const a = 1;\n',
      },
      refused: {
        'src/presentation/providers/session.guard.ts': 'export const a = 1;\n',
      },
      rule: 'framework-provider-folder-holds-only-provider-files',
    },
    {
      allowed: {
        'src/app/index.tsx': 'export const a = 1;\n',
      },
      refused: {
        'app/index.tsx': 'export const a = 1;\n',
        'app/orders/layout.ts': 'export const a = 1;\n',
      },
      rule: 'expo-routes-folder-belongs-to-the-root',
    },
  ])(
    'should refuse only the files that break it when $rule is run',
    ({ allowed, refused, rule }) => {
      // Act
      const run = runRule(rule, {
        ...allowed,
        ...refused,
      });

      // Assert
      expect(run).toStrictEqual({
        files: Object.keys(refused).toSorted(),
        isPassed: false,
      });
    },
  );
});
