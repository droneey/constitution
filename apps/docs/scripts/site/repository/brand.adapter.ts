import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { relative } from 'node:path';

import { parse } from 'yaml';

import { readFileValue } from './file-value.adapter';
import { brandModel } from './models';
import { resolveRepositoryPath } from './repository.adapter';

// Why: the brand is its own package's, read through that package's export,
// never by a path into its folder.
const resolveBrandFilePath = (): string =>
  createRequire(import.meta.url).resolve('@droneey/constitution-brand/brand.yaml');

/** @throws {SourceError} when the brand holds no tagline */
const readTagline = (brandFilePath: string = resolveBrandFilePath()): string =>
  readFileValue({
    model: brandModel,
    parseYamlOrJson: () => parse(readFileSync(brandFilePath, 'utf8')),
    filePath: relative(resolveRepositoryPath(), brandFilePath),
  }).tagline;

export { readTagline };
