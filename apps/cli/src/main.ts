#!/usr/bin/env -S bun --no-env-file
import { createProgram, createWiring } from './root';

// Why: git reads its own configuration from these alone; any other variable of the process is left out of its run.
const gitVariables = [
  'HOME',
  'PATH',
  'XDG_CONFIG_HOME',
];

const program = createProgram(
  createWiring({
    cwd: process.cwd(),
    env: Object.fromEntries(
      gitVariables.flatMap((name) => {
        const variable = process.env[name];

        return variable === undefined
          ? []
          : [
              [
                name,
                variable,
              ],
            ];
      }),
    ),
    write: (text) => {
      process.stdout.write(text);
    },
    writeError: (text) => {
      process.stderr.write(text);
    },
  }),
);

process.exitCode = await program.run(process.argv.slice(2));
