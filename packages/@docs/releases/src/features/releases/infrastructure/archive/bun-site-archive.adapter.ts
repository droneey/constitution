import { posix } from 'node:path';
import { gunzipSync } from 'node:zlib';

import type { SiteArchivePort, SiteFile } from '../../application/contracts';
import { SiteArchiveError, SiteArchiveFailure } from '../../application/errors';
import { MAX_ENTRIES, MAX_UNPACKED_BYTES } from './archive.constants';

// Why: a name that is the release folder itself, or above it, or absolute, lies outside its files.
const OUTSIDE = /^(?:\/|\.\.?(?:\/|$))/u;

/** @throws {SiteArchiveError} when the archive is no gzip, or unpacks past its bound */
const gunzip = (archive: Uint8Array): Uint8Array => {
  try {
    return gunzipSync(archive, {
      maxOutputLength: MAX_UNPACKED_BYTES,
    });
  } catch (error) {
    // Why: zlib throws a RangeError for output past `maxOutputLength`,
    // and an Error for a damaged input.
    throw new SiteArchiveError(
      error instanceof RangeError ? SiteArchiveFailure.TooLarge : SiteArchiveFailure.Unreadable,
      {
        cause: error,
      },
    );
  }
};

/** @throws {SiteArchiveError} when the tarball is damaged */
const listFiles = async (tarball: Uint8Array): Promise<Map<string, File>> => {
  try {
    return await new Bun.Archive(tarball).files();
  } catch (error) {
    throw new SiteArchiveError(SiteArchiveFailure.Unreadable, {
      cause: error,
    });
  }
};

// Why: the archive reader keeps each member's name as written and leaves out links and special
// members, so a name is confirmed inside the archive here and only regular files are ever written.
const createBunSiteArchive = (): SiteArchivePort => ({
  unpack: async (archive): Promise<readonly SiteFile[]> => {
    const files = await listFiles(gunzip(archive));

    if (files.size > MAX_ENTRIES) {
      throw new SiteArchiveError(SiteArchiveFailure.TooLarge);
    }

    const entries = [
      ...files,
    ].map(([name, file]) => ({
      file,
      path: posix.normalize(name),
    }));

    if (entries.some(({ path }) => OUTSIDE.test(path))) {
      throw new SiteArchiveError(SiteArchiveFailure.EntryOutside);
    }

    return Promise.all(
      entries.map(async ({ file, path }) => ({
        content: await file.bytes(),
        path,
      })),
    );
  },
});

export { createBunSiteArchive };
