import { readFileSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { z } from 'zod';

import { allowDocumentScripts, computeIntegrity } from './document-scripts.utils';
import type { Release } from './release-layout.utils';
import {
  ARCHIVE,
  checkArchiveMatches,
  checksumFile,
  findLatestRelease,
  layOutReleases,
  selectKeptReleases,
} from './release-layout.utils';
import type { ServedDocument } from './server-config.utils';
import { buildServerConfig } from './server-config.utils';

const repository = process.env.GITHUB_REPOSITORY ?? 'droneey/constitution';
const apiUrl = process.env.GITHUB_API_URL ?? 'https://api.github.com';
const serverUrl = process.env.GITHUB_SERVER_URL ?? 'https://github.com';
const tokenFile = process.env.GITHUB_TOKEN_FILE ?? '/run/secrets/github_token';
const keptCount = Number(process.env.KEPT_RELEASES ?? '10');
const NOT_FOUND_PAGE = '404.html';
const SHELL_PAGE = '_shell.html';

const log = (message: string): void => {
  process.stderr.write(`${message}\n`);
};

/** @throws {Error} when GitHub does not answer */
const readApi = async (address: string): Promise<unknown> => {
  const token = Bun.file(tokenFile);
  // Why: the token travels in the request's header, read from the mounted secret,
  // never in a process's arguments.
  const response = await fetch(`${apiUrl}/repos/${repository}/${address}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...((await token.exists())
        ? {
            Authorization: `Bearer ${(await token.text()).trim()}`,
          }
        : {}),
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub answered ${address} with ${response.status}.`);
  }

  return response.json();
};

/** @throws {Error} when an archive cannot be read, or does not match its checksum */
const unpackRelease = async (version: string, site: string): Promise<void> => {
  const read = async (name: string): Promise<Uint8Array> => {
    const response = await fetch(
      `${serverUrl}/${repository}/releases/download/v${version}/${name}`,
    );

    if (!response.ok) {
      throw new Error(`The ${name} of v${version} answered ${response.status}.`);
    }

    return new Uint8Array(await response.arrayBuffer());
  };
  const [archive, checksumText] = await Promise.all([
    read(ARCHIVE),
    read(checksumFile),
  ]);

  if (!checkArchiveMatches(new TextDecoder().decode(checksumText), archive)) {
    throw new Error(`The archive of v${version} does not match its checksum.`);
  }

  const downloads = await mkdtemp(path.join(tmpdir(), 'releases-'));

  try {
    await writeFile(path.join(downloads, ARCHIVE), archive);
    await mkdir(path.join(site, `v${version}`), {
      recursive: true,
    });
    const tar = Bun.spawnSync(
      [
        'tar',
        '-xzf',
        path.join(downloads, ARCHIVE),
        '-C',
        path.join(site, `v${version}`),
      ],
      {
        env: {
          // biome-ignore lint/style/useNamingConvention: the variable's own name
          PATH: process.env.PATH ?? '',
        },
      },
    );

    if (!tar.success) {
      throw new Error(`The archive of v${version} could not be unpacked.`);
    }
  } finally {
    await rm(downloads, {
      force: true,
      recursive: true,
    });
  }
};

const allowScripts = async (site: string, file: string): Promise<readonly string[]> => {
  const filePath = path.join(site, file);
  const allowed = allowDocumentScripts(await readFile(filePath, 'utf8'), (source) =>
    computeIntegrity(readFileSync(path.join(site, source))),
  );

  await writeFile(filePath, allowed.html);

  return allowed.hashes;
};

const fetchReleases = async ([
  currentBuild,
  manifest,
  site,
  config,
]: readonly string[]): Promise<void> => {
  if (
    currentBuild === undefined ||
    manifest === undefined ||
    site === undefined ||
    config === undefined
  ) {
    log(
      'Usage: bun scripts/fetch-releases/main.ts <current build> <package manifest> <site> <server config>',
    );
    process.exit(1);
  }

  const { version: current } = z
    .object({
      version: z.string(),
    })
    .parse(await Bun.file(manifest).json());
  const kept: readonly Release[] =
    keptCount === 0 ? [] : selectKeptReleases(await readApi('releases?per_page=100'), keptCount);
  const gitHubLatest =
    keptCount === 0
      ? undefined
      : findLatestRelease(
          await readApi('releases/latest').catch((error: unknown) => {
            log(
              `No latest release could be read, so the current build is the latest: ${String(error)}`,
            );
          }),
        );
  const layout = layOutReleases(kept, current, gitHubLatest);

  await mkdir(site, {
    recursive: true,
  });
  await Promise.all(
    layout.unpacked.map((version) => {
      log(`Unpacking v${version}.`);

      return unpackRelease(version, site);
    }),
  );
  if (layout.servesCurrent) {
    log(`No release carries v${current}: the current build is served under it.`);
    await cp(currentBuild, path.join(site, `v${current}`), {
      recursive: true,
    });
  }
  log(`Latest: v${layout.latest}.`);

  await writeFile(
    path.join(site, 'versions.json'),
    JSON.stringify({
      latest: layout.latest,
      versions: layout.versions,
    }),
  );
  await cp(path.join(site, `v${layout.latest}`, SHELL_PAGE), path.join(site, NOT_FOUND_PAGE));

  const documents: readonly ServedDocument[] = await Promise.all(
    [
      ...new Bun.Glob('v*/**/*.html').scanSync(site),
    ].map(async (file) => ({
      hashes: await allowScripts(site, file),
      path: `/${file}`,
    })),
  );
  await writeFile(
    config,
    buildServerConfig({
      documents: documents.toSorted((left, right) => left.path.localeCompare(right.path)),
      latest: layout.latest,
      notFound: {
        hashes: await allowScripts(site, NOT_FOUND_PAGE),
      },
    }),
  );
};

await fetchReleases(Bun.argv.slice(2));
