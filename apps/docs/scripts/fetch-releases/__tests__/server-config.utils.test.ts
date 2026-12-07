import { describe, expect, it } from 'bun:test';

import { buildServerConfig } from '../server-config.utils';

describe('buildServerConfig', () => {
  it('should lead to the latest release and give each document a policy of its own scripts', () => {
    // Act
    const config = buildServerConfig({
      documents: [
        {
          hashes: [
            'sha256-a',
          ],
          path: '/v1.2.3/docs/index.html',
        },
        {
          hashes: [
            'sha256-b',
            'sha384-c',
          ],
          path: '/v1.2.2/docs/a [b]*.html',
        },
      ],
      latest: '1.2.3',
      notFound: {
        hashes: [
          'sha256-n',
        ],
      },
    });

    // Assert
    expect(config).toBe(`[advanced]

[[advanced.redirects]]
source = "/"
destination = "/v1.2.3/"
kind = 302

[[advanced.redirects]]
source = "/docs"
destination = "/v1.2.3/docs"
kind = 302

[[advanced.redirects]]
source = "/llms.txt"
destination = "/v1.2.3/llms.txt"
kind = 302

[[advanced.redirects]]
source = "/llms-full.txt"
destination = "/v1.2.3/llms-full.txt"
kind = 302

[[advanced.redirects]]
source = "/docs/{**}"
destination = "/v1.2.3/docs/$1"
kind = 302

[[advanced.headers]]
source = "**"

[advanced.headers.headers]
Cache-Control = "no-cache"
Content-Security-Policy = "script-src 'strict-dynamic' 'sha256-n'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'"
Cross-Origin-Opener-Policy = "same-origin"
Permissions-Policy = "accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), serial=(), usb=()"
Strict-Transport-Security = "max-age=63072000; includeSubDomains; preload"
X-Content-Type-Options = "nosniff"
X-Frame-Options = "DENY"

[[advanced.headers]]
source = "/v*/assets/**"

[advanced.headers.headers]
Cache-Control = "public, max-age=31536000, immutable"

[[advanced.headers]]
source = "/v1.2.3/docs{/index.html,//index.html}"

[advanced.headers.headers]
Content-Security-Policy = "script-src 'strict-dynamic' 'sha256-a'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'"

[[advanced.headers]]
source = "/v1.2.2/docs/a%20%5Bb%5D\\\\*.html"

[advanced.headers.headers]
Content-Security-Policy = "script-src 'strict-dynamic' 'sha256-b' 'sha384-c'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'"
`);
  });

  it('should give a document with no script a policy that allows none', () => {
    // Act
    const config = buildServerConfig({
      documents: [
        {
          hashes: [],
          path: '/v1.2.3/a.html',
        },
      ],
      latest: '1.2.3',
      notFound: {
        hashes: [],
      },
    });

    // Assert
    expect(
      config.endsWith(`[[advanced.headers]]
source = "/v1.2.3/a.html"

[advanced.headers.headers]
Content-Security-Policy = "script-src 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'"
`),
    ).toBe(true);
  });
});
