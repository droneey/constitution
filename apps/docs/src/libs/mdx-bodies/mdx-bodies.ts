import type { TOCItemType } from 'fumadocs-core/toc';
import type { CompiledMDXProperties } from 'fumadocs-mdx';

interface MdxBody {
  readonly Body: CompiledMDXProperties['default'];
  readonly toc: TOCItemType[];
}

interface MdxCollection {
  readonly raw: Readonly<Record<string, () => Promise<CompiledMDXProperties>>>;
}

interface MdxBodies {
  /**
   * @throws {RangeError} when no collection holds a body at the path,
   * which is a defect of the build
   */
  readonly load: (collection: string, path: string) => Promise<MdxBody>;
}

const createMdxBodies = (collections: Readonly<Record<string, MdxCollection>>): MdxBodies => ({
  load: async (collection, path): Promise<MdxBody> => {
    // Stryker disable next-line OptionalChaining: an own property of the record is a collection, so the chain never meets undefined
    const raw = Object.hasOwn(collections, collection) ? collections[collection]?.raw : undefined;
    const module =
      raw !== undefined && Object.hasOwn(raw, `./${path}`) ? raw[`./${path}`] : undefined;

    if (module === undefined) {
      // Stryker disable next-line StringLiteral: the message only describes the defect in a trace
      throw new RangeError(`no compiled body at ${collection}:${path}`);
    }

    const { default: Body, toc } = await module();

    return {
      Body,
      toc,
    };
  },
});

export type { MdxBodies, MdxBody };
export { createMdxBodies };
