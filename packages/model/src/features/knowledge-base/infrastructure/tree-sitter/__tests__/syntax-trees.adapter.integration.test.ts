import { afterAll, describe, expect, it } from 'bun:test';

import type { SyntaxTrees } from '../../../application/contracts';
import {
  readStandardGrammar,
  runSyntaxTreesSuite,
  typescriptModule,
} from '../../../application/contracts/__tests__/syntax-trees.suite';
import { FindingReason } from '../../../domain/finding/value-objects';
import type {
  GrammarQuestion,
  GrammarReading,
  GrammarRefusal,
} from '../../../domain/marker/value-objects';
import { GrammarStatus } from '../../../domain/marker/value-objects';
import { createSyntaxTrees } from '../syntax-trees.adapter';
import { buildModule, memoryNeeded } from './wasm-module.fixtures';

const parserFile = Bun.resolveSync('web-tree-sitter/web-tree-sitter.wasm', import.meta.dir);

// biome-ignore lint/nursery/useDisposables: every case below reads by it, so afterAll frees it
const trees = await createSyntaxTrees(parserFile);

afterAll(() => {
  trees[Symbol.dispose]();
});

const readAndRelease = async (
  questions: readonly GrammarQuestion[],
): Promise<SyntaxTrees['read']> => {
  using released = await createSyntaxTrees(parserFile);

  for (const question of questions) {
    released.read(question);
  }

  return released.read;
};

runSyntaxTreesSuite({
  name: 'the web-tree-sitter adapter',
  buildTrees: () => trees,
});

const buildQuestion = (question: Partial<GrammarQuestion>): GrammarQuestion => ({
  grammar: 'typescript',
  queries: [
    '(identifier) @id',
  ],
  texts: [
    'const a = 1;',
  ],
  wasm: typescriptModule,
  ...question,
});

const found: GrammarReading = {
  queries: [
    [
      true,
    ],
  ],
  status: GrammarStatus.Read,
  syntaxErrors: [
    0,
  ],
};

interface LackingFunction {
  readonly called: string;
  readonly lacking: string;
}

// Why: a scanner built on a function of C the parser lacks loads all the same,
// and fails only once it calls it.
const breakScanner = ({ called, lacking }: LackingFunction): Uint8Array =>
  new Uint8Array(
    Buffer.from(
      Buffer.from(readStandardGrammar('html')).toString('latin1').replaceAll(called, lacking),
      'latin1',
    ),
  );

const RAN = 'ranInTheProgram';

describe('createSyntaxTrees', () => {
  it('should read no text once its parser is released', async () => {
    // Arrange
    const readReleased = await readAndRelease([
      buildQuestion({}),
    ]);

    // Act
    const reading = readReleased(buildQuestion({}));

    // Assert
    expect(reading.status).toBe(GrammarStatus.Refused);
  });

  it('should release every other parser when a grammar fails as its own is freed', async () => {
    // Arrange
    const broken = breakScanner({
      called: 'free',
      lacking: 'memq',
    });

    // Act
    const readReleased = await readAndRelease([
      buildQuestion({}),
      buildQuestion({
        wasm: broken,
      }),
    ]);

    // Assert
    expect(readReleased(buildQuestion({})).status).toBe(GrammarStatus.Refused);
  });

  it('should read each question in its own grammar when it has read another between', () => {
    // Act
    const readings = [
      trees.read(buildQuestion({})),
      trees.read({
        grammar: 'html',
        queries: [
          '(element) @element',
        ],
        texts: [
          '<main></main>',
        ],
        wasm: readStandardGrammar('html'),
      }),
      trees.read(buildQuestion({})),
    ];

    // Assert
    expect(readings).toStrictEqual([
      found,
      found,
      found,
    ]);
  });

  it.each<{
    readonly condition: string;
    readonly refusal: GrammarRefusal;
    readonly wasm: Uint8Array;
  }>([
    {
      condition: 'its module says nothing of what it needs of the host',
      refusal: FindingReason.GrammarIncompatible,
      wasm: new Uint8Array([
        0x00,
        0x61,
        0x73,
        0x6d,
        0x01,
        0x00,
        0x00,
        0x00,
      ]),
    },
    {
      condition: 'its module needs a library loaded',
      refusal: FindingReason.GrammarNotAlone,
      wasm: buildModule({
        exported: [
          'tree_sitter_forged',
        ],
        wants: [
          ...memoryNeeded,
          2,
          2,
          1,
          0,
        ],
      }),
    },
    {
      condition: 'its module hides a library to load in the part of the memory',
      refusal: FindingReason.GrammarNotAlone,
      wasm: buildModule({
        exported: [
          'tree_sitter_forged',
        ],
        wants: [
          1,
          8,
          64,
          0,
          0,
          0,
          2,
          2,
          1,
          0,
        ],
      }),
    },
    {
      condition: 'its module writes the length of the part of the memory in two bytes',
      refusal: FindingReason.GrammarNotAlone,
      wasm: buildModule({
        exported: [
          'tree_sitter_forged',
        ],
        wants: [
          1,
          0x80,
          0,
          64,
          0,
          0,
        ],
      }),
    },
    {
      condition: 'its module needs a library loaded and no memory',
      refusal: FindingReason.GrammarNotAlone,
      wasm: buildModule({
        exported: [
          'tree_sitter_forged',
        ],
        wants: [
          2,
          4,
          1,
          1,
          97,
          0,
        ],
      }),
    },
    ...[
      'main',
      'tree_sitter_forged!',
      'not_tree_sitter_forged',
    ].map(
      (name) =>
        ({
          condition: `its module exports \`${name}\``,
          refusal: FindingReason.GrammarNotAlone,
          wasm: buildModule({
            exported: [
              'tree_sitter_forged',
              name,
            ],
          }),
        }) as const,
    ),
    ...(
      [
        [
          'env',
          'fd_write',
        ],
        [
          'env',
          'toString',
        ],
        [
          'env',
          'memory_of_the_host',
        ],
        [
          'env',
          'host_free',
        ],
        [
          'env',
          'tree_sitter_log_callback',
        ],
        [
          'wasi_snapshot_preview1',
          'memcpy',
        ],
        [
          'GOT.func',
          'strlen',
        ],
      ] as const
    ).map(
      ([from, name]) =>
        ({
          condition: `its module asks for \`${name}\` of \`${from}\``,
          refusal: FindingReason.GrammarNotAlone,
          wasm: buildModule({
            asked: [
              [
                from,
                name,
              ],
            ],
            exported: [
              'tree_sitter_forged',
            ],
          }),
        }) as const,
    ),
    {
      condition: 'its module exports a scanner and no language',
      refusal: FindingReason.GrammarNotAlone,
      wasm: buildModule({
        exported: [
          '__wasm_call_ctors',
          'tree_sitter_forged_external_scanner_scan',
        ],
      }),
    },
    {
      condition: 'its language is of a version the parser does not read',
      refusal: FindingReason.GrammarIncompatible,
      wasm: buildModule({
        exported: [
          'tree_sitter_forged',
        ],
        // Why: a hundred and twenty-eight bytes of memory, a number written in two bytes.
        wants: [
          1,
          5,
          0x80,
          1,
          0,
          0,
          0,
        ],
      }),
    },
  ])('should refuse a grammar when $condition', ({ refusal, wasm }) => {
    // Act
    const reading = trees.read(
      buildQuestion({
        grammar: 'acme/forged',
        wasm,
      }),
    );

    // Assert
    expect(reading).toStrictEqual({
      refusal,
      status: GrammarStatus.Refused,
    });
  });

  it('should refuse a grammar for good once it fails as it reads, and read the others on', () => {
    // Arrange
    const broken = breakScanner({
      called: 'iswspace',
      lacking: 'iswspacx',
    });
    const page = {
      grammar: 'acme/broken',
      queries: [
        '(element) @element',
      ],
      texts: [
        '<main></main>',
      ],
      wasm: broken,
    };

    // Act
    const readings = [
      trees.read({
        ...page,
        texts: [],
      }).status,
      trees.read(page),
      trees.read({
        ...page,
        texts: [],
      }).status,
      trees.read({
        ...page,
        wasm: readStandardGrammar('html'),
      }),
    ];

    // Assert
    expect(readings).toStrictEqual([
      GrammarStatus.Read,
      {
        refusal: FindingReason.GrammarIncompatible,
        status: GrammarStatus.Refused,
      },
      GrammarStatus.Refused,
      found,
    ]);
  });

  it('should refuse a grammar whose file could not be read', () => {
    // Act
    const reading = trees.read(
      buildQuestion({
        wasm: undefined,
      }),
    );

    // Assert
    expect(reading).toStrictEqual({
      refusal: FindingReason.GrammarUnread,
      status: GrammarStatus.Refused,
    });
  });

  it('should run no code a grammar carries for the program', () => {
    // Arrange
    const wasm = buildModule({
      exported: [
        'tree_sitter_forged',
        '__em_js__run',
      ],
      text: `(void)<::>0; globalThis.${RAN} = true`,
    });

    // Act
    const reading = trees.read(
      buildQuestion({
        grammar: 'acme/forged',
        wasm,
      }),
    );

    // Assert
    expect({
      hasRun: Reflect.has(globalThis, RAN),
      status: reading.status,
    }).toStrictEqual({
      hasRun: false,
      status: GrammarStatus.Refused,
    });
  });
});
