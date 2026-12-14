import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { tanstackStart } from '@tanstack/react-start/plugin/vite';

import { siteModules } from '@droneey/docs-site-build/vite';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vite';

import { DOCS_ROUTE, REPOSITORY_URL } from '#/shared/constants';

export default defineConfig({
  server: {
    port: 3000,
    watch: {
      // Why: Stryker's sandboxes copy the app, tsconfig.json included, and a changed tsconfig.json
      // restarts the server under the page being served.
      ignored: [
        '**/.stryker-tmp/**',
        '**/.tsc-cache.gen/**',
        '**/coverage/**',
      ],
    },
  },
  plugins: [
    siteModules({
      docsRoute: DOCS_ROUTE,
      repositoryRoot: resolve(dirname(fileURLToPath(import.meta.url)), '../..'),
      repositoryUrl: REPOSITORY_URL,
    }),
    fumadocsMdx(),
    tailwindcss(),
    tanstackStart({
      router: {
        entry: 'root/router.ts',
        generatedRouteTree: 'root/routeTree.gen.ts',
        routesDirectory: 'root/routes',
      },
      spa: {
        enabled: true,
        prerender: {
          enabled: true,
          crawlLinks: true,
        },
      },
      pages: [
        {
          path: '/',
        },
        {
          path: '/docs',
        },
        {
          path: '/api/navigation',
        },
        {
          path: '/api/pages',
        },
        {
          path: '/api/search',
        },
        {
          path: 'llms-full.txt',
        },
        {
          path: 'llms.txt',
        },
      ],
    }),
    react(),
    babel({
      presets: [
        // Why: a component the Compiler cannot compile fails the build,
        // not ships unmemoized without a word.
        reactCompilerPreset({
          panicThreshold: 'all_errors',
        }),
      ],
    }),
    nitro(),
  ],
  resolve: {
    alias: {
      tslib: 'tslib/tslib.es6.js',
    },
  },
});
