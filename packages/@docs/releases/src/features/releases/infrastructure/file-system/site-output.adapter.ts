import { lstatSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

import type { SiteOutputPort, SiteStaging } from '../../application/contracts';
import { SiteOutputError, SiteOutputFailure } from '../../application/errors';
import { ReleaseVersion } from '../../domain/release/value-objects';
import { allowDocumentScripts, computeIntegrity } from './document-scripts';
import { manifestDto } from './dtos';
import {
  MAX_DOCUMENT_BYTES,
  MAX_MANIFEST_BYTES,
  NOT_FOUND_PAGE,
  SERVER_CONFIG,
  SHELL_PAGE,
  SITE_BASE,
  SITE_FOLDER,
  STAGING_PREFIX,
  VERSIONS_FILE,
} from './file-system.constants';
import type { ServedDocument } from './server-config';
import { buildServerConfig } from './server-config';

const documentGlob = new Bun.Glob('v*/**/*.html');

const clashCodes: ReadonlySet<unknown> = new Set([
  'EEXIST',
  'ENOTDIR',
]);

const checkIsClash = (error: unknown): boolean =>
  error instanceof Error && clashCodes.has(Reflect.get(error, 'code'));

// Why: a link at the output, even one that leads nowhere, is an entry a rename would replace.
const checkExists = (path: string): boolean =>
  lstatSync(path, {
    throwIfNoEntry: false,
  }) !== undefined;

const checkIsInside = (root: string, path: string): boolean => {
  const fromRoot = relative(root, path);

  // Why: the path is a regular file's, never the root or its parent, so only a climb out or another
  // root is outside it.
  return (
    !fromRoot.startsWith(`..${sep}`) &&
    // Stryker disable next-line ConditionalExpression: on POSIX the path between two absolute paths is never absolute
    !isAbsolute(fromRoot)
  );
};

/** @throws {SiteOutputError} when the file is larger than its bound */
const readBounded = async (
  path: string,
  maxBytes: number,
  failure: SiteOutputFailure,
): Promise<string> => {
  // Why: the size is the file's a link leads to, as the read follows it.
  if ((await stat(path)).size > maxBytes) {
    throw new SiteOutputError({
      code: failure,
      path,
    });
  }

  return readFile(path, 'utf8');
};

// Why: an address the document loads is resolved against the document's own, as the browser does.
/** @throws {SiteOutputError} when the address is unreadable or names another host */
const resolveScript = (
  document: string,
  source: string,
  problem: ConstructorParameters<typeof SiteOutputError>[0],
): string => {
  const base = new URL(SITE_BASE);
  const address = URL.parse(source, new URL(document, base).href);

  if (address?.origin !== base.origin) {
    throw new SiteOutputError(problem);
  }

  return decodeURIComponent(address.pathname);
};

/**
 * @throws {SiteOutputError} when the script is missing, lies outside the site, is no file, or is
 * too large
 */
const computeScriptIntegrity = (site: string, document: string, source: string): string => {
  const problem = {
    code: SiteOutputFailure.ScriptOutside,
    path: document,
  };
  const address = resolveScript(document, source, problem);
  let path: string;

  try {
    path = realpathSync(join(site, address));
  } catch (error) {
    throw new SiteOutputError(problem, {
      cause: error,
    });
  }

  if (!checkIsInside(site, path) || !statSync(path).isFile()) {
    throw new SiteOutputError(problem);
  }

  if (statSync(path).size > MAX_DOCUMENT_BYTES) {
    throw new SiteOutputError({
      code: SiteOutputFailure.DocumentTooLarge,
      path: address,
    });
  }

  return computeIntegrity(readFileSync(path));
};

const secureDocument = async (
  site: string,
  file: string,
  signal: AbortSignal,
): Promise<readonly string[]> => {
  const path = join(site, file);
  const allowed = allowDocumentScripts(
    await readBounded(path, MAX_DOCUMENT_BYTES, SiteOutputFailure.DocumentTooLarge),
    (source) => computeScriptIntegrity(site, file, source),
  );

  signal.throwIfAborted();
  await writeFile(path, allowed.html);

  return allowed.hashes;
};

const createStaging = (staging: string, output: string): SiteStaging => {
  const site = join(staging, SITE_FOLDER);

  return {
    completeSite: async (layout, signal) => {
      signal.throwIfAborted();
      await mkdir(site, {
        recursive: true,
      });
      signal.throwIfAborted();
      await writeFile(
        join(site, VERSIONS_FILE),
        JSON.stringify({
          latest: layout.latest,
          versions: layout.versions,
        }),
      );
      signal.throwIfAborted();
      await cp(join(site, `v${layout.latest}`, SHELL_PAGE), join(site, NOT_FOUND_PAGE));

      const realSite = realpathSync(site);
      const documents: ServedDocument[] = [];

      for (const file of [
        ...documentGlob.scanSync(realSite),
      ].toSorted()) {
        documents.push({
          // biome-ignore lint/performance/noAwaitInLoops: one document at a time, so a site of many documents holds one in memory
          hashes: await secureDocument(realSite, file, signal),
          path: `/${file}`,
        });
      }

      const notFound = {
        hashes: await secureDocument(realSite, NOT_FOUND_PAGE, signal),
      };

      signal.throwIfAborted();
      await writeFile(
        join(staging, SERVER_CONFIG),
        buildServerConfig({
          documents,
          latest: layout.latest,
          notFound,
        }),
      );
    },
    copyCurrentBuild: async (buildFolder, version, signal) => {
      await cp(buildFolder, join(site, `v${version}`), {
        filter: () => {
          signal.throwIfAborted();

          return true;
        },
        recursive: true,
      });
      signal.throwIfAborted();
    },
    discard: () =>
      rm(staging, {
        force: true,
        recursive: true,
      }),
    publish: () => rename(staging, output),
    writeRelease: async (version, files, signal) => {
      const release = join(site, `v${version}`);

      for (const file of files) {
        const path = join(release, file.path);
        const clash = {
          code: SiteOutputFailure.EntryClash,
          path: file.path,
        };

        if (!checkIsInside(release, path)) {
          throw new SiteOutputError(clash);
        }

        signal.throwIfAborted();
        // biome-ignore lint/performance/noAwaitInLoops: one file at a time, so an archive of many files opens one at once
        await mkdir(dirname(path), {
          recursive: true,
        }).catch((error: unknown) => {
          throw checkIsClash(error)
            ? new SiteOutputError(clash, {
                cause: error,
              })
            : error;
        });
        signal.throwIfAborted();
        await writeFile(path, file.content, {
          flag: 'wx',
        }).catch((error: unknown) => {
          throw checkIsClash(error)
            ? new SiteOutputError(clash, {
                cause: error,
              })
            : error;
        });
      }
    },
  };
};

const createFileSystemSiteOutput = (): SiteOutputPort => ({
  open: async (outputFolder) => {
    const output = resolve(outputFolder);

    if (checkExists(output)) {
      throw new SiteOutputError({
        code: SiteOutputFailure.OutputExists,
        path: outputFolder,
      });
    }

    // Why: a staging folder beside the output, made only for its creator under a name no other run
    // can take, then renamed into place, so the site lands whole or not at all.
    const staging = await mkdtemp(join(dirname(output), STAGING_PREFIX));

    return createStaging(staging, output);
  },
  readCurrentVersion: async (manifestFile) => {
    const problem = {
      code: SiteOutputFailure.ManifestUnreadable,
      path: manifestFile,
    };
    let version: ReleaseVersion | undefined;

    try {
      version = ReleaseVersion.parse(
        manifestDto.parse(
          JSON.parse(
            await readBounded(
              manifestFile,
              MAX_MANIFEST_BYTES,
              SiteOutputFailure.ManifestUnreadable,
            ),
          ),
        ).version,
      );
    } catch (error) {
      throw new SiteOutputError(problem, {
        cause: error,
      });
    }

    if (version === undefined) {
      throw new SiteOutputError(problem);
    }

    return version;
  },
});

export { createFileSystemSiteOutput };
