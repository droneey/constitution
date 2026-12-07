import type { Brand } from '#/kernel/types';

import { VersionError } from '../errors';

type Version = Brand<string, 'Version'>;

const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;

const checkIsVersion = (candidate: unknown): candidate is Version =>
  typeof candidate === 'string' && VERSION_PATTERN.test(candidate);

/** @throws {VersionError} when the text is no `<major>.<minor>.<patch>` */
const create = (text: string): Version => {
  if (!checkIsVersion(text)) {
    throw new VersionError();
  }

  return text;
};

const Version = {
  create,
  checkIsVersion,
} as const;

export { Version };
