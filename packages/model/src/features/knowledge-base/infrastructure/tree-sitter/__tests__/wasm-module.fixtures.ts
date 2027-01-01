interface ModuleParts {
  // Why: each function it asks its host for, by the module and the name it asks for it by.
  readonly asked?: readonly (readonly [
    string,
    string,
  ])[];
  readonly exported: readonly string[];
  readonly text?: string;
  // Why: the parts of its `dylink.0` section, what the module asks of its host.
  readonly wants?: readonly number[];
}

const moduleHead = [
  0x00,
  0x61,
  0x73,
  0x6d,
  0x01,
  0x00,
  0x00,
  0x00,
];

// Why: a parser asks the host for memory alone, here sixty-four bytes.
const memoryNeeded = [
  1,
  4,
  64,
  0,
  0,
  0,
];

const CUSTOM = 0;
const TYPES = 1;
const IMPORTS = 2;
const FUNCTIONS = 3;
const EXPORTS = 7;
const CODE = 10;
const DATA = 11;

// Why: WebAssembly writes each length and count as LEB128, seven bits a byte, the lowest first.
const writeCount = (count: number): readonly number[] =>
  count < 128
    ? [
        count,
      ]
    : [
        (count % 128) + 128,
        ...writeCount(Math.floor(count / 128)),
      ];

const writeText = (text: string): readonly number[] => {
  const bytes = new TextEncoder().encode(text);

  return [
    ...writeCount(bytes.length),
    ...bytes,
  ];
};

const writeSection = (id: number, content: readonly number[]): readonly number[] => [
  id,
  ...writeCount(content.length),
  ...content,
];

// Why: a module as a hand would forge one: each name it exports is one function,
// which answers where its memory starts, and the text lies there.
const buildModule = ({
  asked = [],
  exported,
  text = '',
  wants = memoryNeeded,
}: ModuleParts): Uint8Array =>
  new Uint8Array([
    ...moduleHead,
    ...writeSection(CUSTOM, [
      ...writeText('dylink.0'),
      ...wants,
    ]),
    // Why: one type, a function of nothing that answers an i32.
    ...writeSection(
      TYPES,
      [
        1,
        0x60,
        0,
        1,
        0x7f,
      ],
    ),
    // Why: the memory, of one page or more, and the i32 where the module's own starts.
    ...writeSection(IMPORTS, [
      asked.length + 2,
      ...asked.flatMap(([from, name]) => [
        ...writeText(from),
        ...writeText(name),
        0x00,
        0,
      ]),
      ...writeText('env'),
      ...writeText('memory'),
      0x02,
      0,
      1,
      ...writeText('env'),
      ...writeText('__memory_base'),
      0x03,
      0x7f,
      0,
    ]),
    ...writeSection(
      FUNCTIONS,
      [
        1,
        0,
      ],
    ),
    ...writeSection(EXPORTS, [
      ...writeCount(exported.length),
      ...exported.flatMap((name) => [
        ...writeText(name),
        ...(name.startsWith('__em_js__')
          ? [
              0x03,
              0,
            ]
          : [
              0x00,
              asked.length,
            ]),
      ]),
    ]),
    // Why: the function's body reads that global and ends.
    ...writeSection(
      CODE,
      [
        1,
        4,
        0,
        0x23,
        0,
        0x0b,
      ],
    ),
    // Why: the text lies where the module's memory starts, as the global says, and ends by a NUL.
    ...writeSection(DATA, [
      1,
      0,
      0x23,
      0,
      0x0b,
      ...writeText(`${text}\0`),
    ]),
  ]);

export { buildModule, memoryNeeded };
