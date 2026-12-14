import { gzipSync } from 'node:zlib';

enum MemberKind {
  File = '0',
  SymbolicLink = '2',
}

interface Member {
  readonly content?: string;
  readonly kind?: MemberKind;
  readonly linkTarget?: string;
  readonly name: string;
}

const BLOCK_BYTES = 512;
const MODE = '0000644\0';

const writeOctal = (number: number, width: number): string =>
  `${number.toString(8).padStart(width - 1, '0')}\0`;

// Why: a tarball written byte by byte, so a spec holds members no archiving tool would write,
// such as a name that climbs out of the archive.
const createHeader = ({
  content = '',
  kind = MemberKind.File,
  linkTarget = '',
  name,
}: Member): Uint8Array => {
  const header = new Uint8Array(BLOCK_BYTES);
  const put = (text: string, offset: number): void => {
    header.set(new TextEncoder().encode(text), offset);
  };

  put(name, 0);
  put(MODE, 100);
  put(writeOctal(0, 8), 108);
  put(writeOctal(0, 8), 116);
  put(writeOctal(new TextEncoder().encode(content).byteLength, 12), 124);
  put(writeOctal(0, 12), 136);
  put('        ', 148);
  put(kind, 156);
  put(linkTarget, 157);
  put('ustar\0', 257);
  put('00', 263);
  put(
    `${header
      .reduce((sum, byte) => sum + byte, 0)
      .toString(8)
      .padStart(6, '0')}\0 `,
    148,
  );

  return header;
};

export const createTarball = (members: readonly Member[]): Uint8Array => {
  const blocks = members.flatMap((member) => {
    const content = new TextEncoder().encode(member.content ?? '');
    const padded = new Uint8Array(Math.ceil(content.byteLength / BLOCK_BYTES) * BLOCK_BYTES);

    padded.set(content);

    return [
      createHeader(member),
      padded,
    ];
  });

  return Buffer.concat([
    ...blocks,
    new Uint8Array(BLOCK_BYTES * 2),
  ]);
};

export const createArchive = (members: readonly Member[]): Uint8Array =>
  gzipSync(createTarball(members));

export { MemberKind };
