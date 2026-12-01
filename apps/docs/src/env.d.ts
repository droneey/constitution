interface ImportMetaEnv {
  readonly VITE_CONSTITUTION_VERSION: string;
}

// Why: served by the `bookModules` Vite plugin from the book's pages, built in memory from the model.
declare module 'virtual:book/pages' {
  const pages: readonly (import('#/features/content/infrastructure/fumadocs-mdx').BookPage & {
    readonly body: () => Promise<import('fumadocs-mdx').CompiledMDXProperties>;
  })[];

  export default pages;
}

declare module 'virtual:book/bodies' {
  const bodies: Readonly<
    Record<string, () => Promise<import('fumadocs-mdx').CompiledMDXProperties>>
  >;

  export default bodies;
}
