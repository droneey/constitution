import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { relative } from 'node:path';

import { parse } from 'yaml';

import { brandDto } from './dtos';
import { readFileValue } from './file-value.adapter';
import type { Repository } from './repository.adapter';

// Why: the brand is its own package's, read through that package's export,
// never by a path into its folder.
const resolveBrandFilePath = (): string =>
  createRequire(import.meta.url).resolve('@droneey/constitution-brand/brand.yaml');

/** @throws {SourceError} when the brand holds no tagline */
const readTagline = (
  repository: Repository,
  brandFilePath: string = resolveBrandFilePath(),
): string =>
  readFileValue({
    dto: brandDto,
    parseYamlOrJson: () => parse(readFileSync(brandFilePath, 'utf8')),
    filePath: relative(repository.root, brandFilePath),
  }).tagline;

export { readTagline };
