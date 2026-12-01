interface MemoryProject {
  readonly committed: ReadonlyMap<string, string>;
  readonly files: Map<string, string>;
  readonly ignored: Set<string>;
  readonly isRepository: boolean;
  readonly links: Set<string>;
  readonly tracked: Set<string>;
}

interface MemoryStart {
  readonly committed?: Readonly<Record<string, string>>;
  readonly files?: Readonly<Record<string, string>>;
  readonly ignored?: readonly string[];
  readonly isRepository?: boolean;
  readonly links?: readonly string[];
  readonly tracked?: readonly string[];
}

const createMemoryProject = ({
  files = {},
  committed = files,
  ignored = [],
  isRepository = true,
  links = [],
  tracked = [],
}: MemoryStart): MemoryProject => ({
  committed: new Map(Object.entries(committed)),
  files: new Map(Object.entries(files)),
  ignored: new Set(ignored),
  isRepository,
  links: new Set(links),
  tracked: new Set(tracked),
});

export type { MemoryProject, MemoryStart };
export { createMemoryProject };
