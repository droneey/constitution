/**
 * A project held in memory: its files by path, the paths git ignores, its links, the paths git tracks that the disk
 * lacks, and whether it is a repository.
 */
interface MemoryProject {
  readonly files: Map<string, string>;
  readonly ignored: Set<string>;
  readonly isRepository: boolean;
  readonly links: Set<string>;
  readonly tracked: Set<string>;
}

/** What a memory project starts with; every part is optional. */
interface MemoryStart {
  readonly files?: Readonly<Record<string, string>>;
  readonly ignored?: readonly string[];
  readonly isRepository?: boolean;
  readonly links?: readonly string[];
  readonly tracked?: readonly string[];
}

const createMemoryProject = ({
  files = {},
  ignored = [],
  isRepository = true,
  links = [],
  tracked = [],
}: MemoryStart): MemoryProject => ({
  files: new Map(Object.entries(files)),
  ignored: new Set(ignored),
  isRepository,
  links: new Set(links),
  tracked: new Set(tracked),
});

export type { MemoryProject, MemoryStart };
export { createMemoryProject };
