import { resolve } from 'node:path';

/** A presets command's options, parsed: the project's folder, absolute. */
interface PresetsOptions {
  readonly project: string;
}

/** What parsing the options needs: commander's raw options and the working folder they are read from. */
interface RawOptions {
  readonly cwd: string;
  readonly raw: unknown;
}

// Why: commander types an option as whatever the command line held, so `--project` is read as text or left out.
const parsePresetsOptions = ({ cwd, raw }: RawOptions): PresetsOptions => {
  const project: unknown =
    typeof raw === 'object' && raw !== null ? Reflect.get(raw, 'project') : undefined;

  return {
    project: resolve(cwd, typeof project === 'string' ? project : '.'),
  };
};

export { parsePresetsOptions };
