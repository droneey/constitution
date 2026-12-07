import path from 'node:path';

import { z } from 'zod';

export const SERVE_TIMEOUT_MILLISECONDS = 900_000;

const appFolder = path.join(import.meta.dir, '..', '..');

const port = process.env.DOCS_PORT ?? '3000';

// Why: Docker finds its daemon and its settings by these, and Compose reads the port and the kept
// releases from them; no other variable of the run reaches it.
const composeVariables = Object.fromEntries(
  [
    'DOCKER_CONFIG',
    'DOCKER_HOST',
    'DOCS_KEPT_RELEASES',
    'DOCS_PORT',
    'HOME',
    'PATH',
  ].flatMap((name) => {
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
);

const runCompose = (...arguments_: readonly string[]): void => {
  const { exitCode } = Bun.spawnSync(
    [
      'docker',
      'compose',
      '--profile',
      'production',
      ...arguments_,
    ],
    {
      cwd: appFolder,
      env: composeVariables,
      stderr: 'inherit',
      stdout: 'inherit',
    },
  );

  if (exitCode !== 0) {
    throw new Error(`docker compose ${arguments_.join(' ')} exited with ${exitCode}.`);
  }
};

export const serveSite = (): void => {
  runCompose('up', '--build', '--detach', '--wait');
};

export const stopSite = (): void => {
  runCompose('down');
};

export const fetchServed = (address: string): Promise<Response> =>
  fetch(`http://127.0.0.1:${port}${address}`, {
    redirect: 'manual',
  });

export const readLatestVersion = async (): Promise<string> =>
  z
    .object({
      latest: z.string(),
    })
    .parse(await (await fetchServed('/versions.json')).json()).latest;

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;

const INTEGRITY = /\sintegrity="([^"]+)"/;

const SOURCE = /\ssrc="([^"]+)"/;

const computeSha256 = (text: string): string =>
  `sha256-${new Bun.CryptoHasher('sha256').update(text).digest('base64')}`;

export const collectScriptSources = (html: string): string =>
  [
    ...new Set(
      [
        ...html.matchAll(SCRIPT),
      ].map(
        ([, attributes = '', text = '']) => INTEGRITY.exec(attributes)?.[1] ?? computeSha256(text),
      ),
    ),
  ]
    .map((source) => `'${source}'`)
    .join(' ');

export const collectLoadedScripts = (
  html: string,
): readonly {
  integrity: string;
  source: string;
}[] =>
  [
    ...html.matchAll(SCRIPT),
  ].flatMap(([, attributes = '']) => {
    const source = SOURCE.exec(attributes)?.[1];

    return source === undefined
      ? []
      : [
          {
            integrity: INTEGRITY.exec(attributes)?.[1] ?? '',
            source,
          },
        ];
  });

export const computeServedIntegrity = async (address: string): Promise<string> =>
  `sha384-${new Bun.CryptoHasher('sha384').update(await (await fetchServed(address)).arrayBuffer()).digest('base64')}`;
