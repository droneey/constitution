// Why: first, so zod is set before any imported module builds a schema.
import '#/root/schema-checks';

import { StrictMode } from 'react';

import { StartClient } from '@tanstack/react-start/client';

import { hydrateRoot } from 'react-dom/client';

import { faultReporter } from '#/infrastructure/runtime';
import { keepOneLayout } from '#/libs/ui';

keepOneLayout();

hydrateRoot(
  document,
  <StrictMode>
    <StartClient />
  </StrictMode>,
  {
    onCaughtError: faultReporter.report,
    onRecoverableError: faultReporter.report,
    onUncaughtError: faultReporter.report,
  },
);
