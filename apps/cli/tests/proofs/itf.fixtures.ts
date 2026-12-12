import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { parseUntypedTrace, transformITFValue } from '@firfi/itf-trace-parser';

const TRACES = 10;
const STEPS = 20;
type Fields = Readonly<Record<string, unknown>>;

const checkIsFields = (raw: unknown): raw is Fields =>
  typeof raw === 'object' &&
  raw !== null &&
  !(raw instanceof Set) &&
  !(raw instanceof Map) &&
  !Array.isArray(raw);

const readFields = (raw: unknown, where: string): Fields => {
  if (!checkIsFields(raw)) {
    throw new Error(`${where}: not a record`);
  }

  return raw;
};

const readText = (raw: unknown, where: string): string => {
  if (typeof raw !== 'string') {
    throw new Error(`${where}: not a text`);
  }

  return raw;
};

const readBoolean = (raw: unknown, where: string): boolean => {
  if (typeof raw !== 'boolean') {
    throw new Error(`${where}: not a boolean`);
  }

  return raw;
};

const readWhole = (raw: unknown, where: string): number => {
  if (typeof raw !== 'bigint') {
    throw new Error(`${where}: not a whole number`);
  }

  return Number(raw);
};

const readItems = (raw: unknown, where: string): readonly unknown[] => {
  if (!Array.isArray(raw)) {
    throw new Error(`${where}: not a list`);
  }

  return raw;
};

const readMembers = (raw: unknown, where: string): readonly unknown[] => {
  if (!(raw instanceof Set)) {
    throw new Error(`${where}: not a set`);
  }

  return [
    ...raw,
  ];
};

const readPairs = (
  raw: unknown,
  where: string,
): readonly (readonly [
  unknown,
  unknown,
])[] => {
  if (!(raw instanceof Map)) {
    throw new Error(`${where}: not a map`);
  }

  return [
    ...raw,
  ];
};

// Why: a seed the failure names repeats the traces: QUINT_SEED=<seed> bun run test:proofs
const drawSeed = (): string =>
  process.env.QUINT_SEED ?? `0x${crypto.getRandomValues(new Uint32Array(1))[0]?.toString(16)}`;

const readQuintHome = (): string => {
  const home = process.env.QUINT_HOME;

  // Why: without it Quint downloads its Rust evaluator unchecked;
  // mise.toml sets it to the one mise.lock checks.
  if (home === undefined) {
    throw new Error('QUINT_HOME is not set: run the proofs in the environment mise.toml sets');
  }

  return home;
};

const drawTraces = (spec: string, seed: string): readonly unknown[] => {
  const folder = mkdtempSync(join(tmpdir(), 'cli-traces-'));

  try {
    const run = Bun.spawnSync(
      [
        'quint',
        'run',
        spec,
        '--mbt',
        '--step=rootHeavy',
        '--backend=rust',
        `--seed=${seed}`,
        `--max-samples=${TRACES}`,
        `--n-traces=${TRACES}`,
        `--max-steps=${STEPS}`,
        `--out-itf=${join(folder, 'trace{seq}.itf.json')}`,
      ],
      {
        // Why: Quint needs only its own binary on PATH,
        // its cache under HOME and the evaluator QUINT_HOME holds.
        env: Object.fromEntries([
          [
            'HOME',
            process.env.HOME ?? '',
          ],
          [
            'PATH',
            process.env.PATH ?? '',
          ],
          [
            'QUINT_HOME',
            readQuintHome(),
          ],
        ]),
      },
    );

    if (run.exitCode !== 0) {
      throw new Error(`quint run failed: ${run.stderr.toString('utf8')}`);
    }

    const traces = readdirSync(folder);

    // Why: a run that writes no trace would compare nothing and pass.
    if (traces.length === 0) {
      throw new Error(`quint run wrote no trace of ${spec}`);
    }

    // Why: parseUntypedTrace leaves ITF's sets, maps and big integers as they are on the wire.
    return traces.flatMap((name) =>
      parseUntypedTrace(JSON.parse(readFileSync(join(folder, name), 'utf8'))).states.map((state) =>
        transformITFValue(state),
      ),
    );
  } finally {
    rmSync(folder, {
      force: true,
      recursive: true,
    });
  }
};

type AnswerPair = readonly [
  unknown,
  unknown,
];

const findMismatches = <T>(
  cases: readonly T[],
  buildPair: (drawn: T) => AnswerPair,
): readonly {
  readonly code: unknown;
  readonly drawn: T;
  readonly spec: unknown;
}[] =>
  cases
    .map((drawn) => ({
      drawn,
      pair: buildPair(drawn),
    }))
    .filter(({ pair }) => !Bun.deepEquals(pair[0], pair[1], true))
    .slice(0, 3)
    .map(({ drawn, pair }) => ({
      code: pair[1],
      drawn,
      spec: pair[0],
    }));

export type { AnswerPair };
export {
  drawSeed,
  drawTraces,
  findMismatches,
  readBoolean,
  readFields,
  readItems,
  readMembers,
  readPairs,
  readText,
  readWhole,
};
