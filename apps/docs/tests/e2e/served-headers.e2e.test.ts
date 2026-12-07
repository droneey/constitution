import { afterAll, beforeAll, describe, expect, it } from 'bun:test';

import {
  collectLoadedScripts,
  collectScriptSources,
  computeServedIntegrity,
  fetchServed,
  readLatestVersion,
  SERVE_TIMEOUT_MILLISECONDS,
  serveSite,
  stopSite,
} from './served-site.fixtures';

const buildPolicyAllowing = (sources: string): string =>
  `script-src 'strict-dynamic' ${sources}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'`;

beforeAll(serveSite, SERVE_TIMEOUT_MILLISECONDS);

afterAll(stopSite);

describe('the served site', () => {
  it('should serve a document with a policy that allows only its own scripts', async () => {
    // Arrange
    const latest = await readLatestVersion();

    // Act
    const answer = await fetchServed(`/v${latest}/docs/`);

    // Assert
    expect(answer.headers.get('content-security-policy')).toBe(
      buildPolicyAllowing(collectScriptSources(await answer.text())),
    );
  });

  it('should bind each script a document loads to the integrity of the file served', async () => {
    // Arrange
    const latest = await readLatestVersion();
    const scripts = collectLoadedScripts(await (await fetchServed(`/v${latest}/docs/`)).text());

    // Act
    const integrities = await Promise.all(
      scripts.map(({ source }) => computeServedIntegrity(source)),
    );

    // Assert
    expect(integrities).toStrictEqual(scripts.map(({ integrity }) => integrity));
  });

  it('should serve no release whose site the Trusted Types policy blocks', async () => {
    // Act
    const answer = await fetchServed('/v0.95.0/docs/');

    // Assert
    expect(answer.status).toBe(404);
  });

  it('should answer an address with no file with the not-found page and its policy', async () => {
    // Act
    const answer = await fetchServed('/no-such-page');

    // Assert
    expect({
      policy: answer.headers.get('content-security-policy'),
      status: answer.status,
    }).toStrictEqual({
      policy: buildPolicyAllowing(collectScriptSources(await answer.text())),
      status: 404,
    });
  });

  it('should send every answer the headers that keep the browser defence on', async () => {
    // Act
    const answer = await fetchServed('/versions.json');

    // Assert
    expect({
      cacheControl: answer.headers.get('cache-control'),
      crossOriginOpenerPolicy: answer.headers.get('cross-origin-opener-policy'),
      permissionsPolicy: answer.headers.get('permissions-policy'),
      strictTransportSecurity: answer.headers.get('strict-transport-security'),
      xContentTypeOptions: answer.headers.get('x-content-type-options'),
      xFrameOptions: answer.headers.get('x-frame-options'),
    }).toStrictEqual({
      cacheControl: 'no-cache',
      crossOriginOpenerPolicy: 'same-origin',
      permissionsPolicy:
        'accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), serial=(), usb=()',
      strictTransportSecurity: 'max-age=63072000; includeSubDomains; preload',
      xContentTypeOptions: 'nosniff',
      xFrameOptions: 'DENY',
    });
  });

  it('should let a browser keep a built asset for a year', async () => {
    // Arrange
    const latest = await readLatestVersion();
    const [script] = collectLoadedScripts(await (await fetchServed(`/v${latest}/docs/`)).text());

    // Act
    const answer = await fetchServed(script?.source ?? '');

    // Assert
    expect(answer.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
  });

  it('should lead the root to the latest release', async () => {
    // Arrange
    const latest = await readLatestVersion();

    // Act
    const answer = await fetchServed('/');

    // Assert
    expect({
      location: answer.headers.get('location'),
      status: answer.status,
    }).toStrictEqual({
      location: `/v${latest}/`,
      status: 302,
    });
  });
});
