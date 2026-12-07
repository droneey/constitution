import type { ExitCode } from '#/features/brand';
import { createGenerateBrand, createGenerateBrandProgram } from '#/features/brand';
import { createColorjsColourGamut } from '#/features/brand/infrastructure/colorjs';
import { createBrandFiles } from '#/features/brand/infrastructure/files';
import { createTakumiImageRenderer } from '#/features/brand/infrastructure/takumi';

interface ProgramInput {
  readonly argv: readonly string[];
  readonly cwd: string;
  readonly write: (text: string) => void;
  readonly writeError: (text: string) => void;
}

const runProgram = async ({ argv, cwd, write, writeError }: ProgramInput): Promise<ExitCode> =>
  createGenerateBrandProgram({
    generateBrand: async () =>
      createGenerateBrand({
        brandFiles: createBrandFiles({
          folder: cwd,
        }),
        colourGamut: createColorjsColourGamut(),
        imageRenderer: await createTakumiImageRenderer(),
      })(),
    write,
    writeError,
  }).run(argv);

export type { ProgramInput };
export { runProgram };
