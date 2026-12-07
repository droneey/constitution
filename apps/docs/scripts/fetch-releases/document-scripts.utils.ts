interface AllowedDocument {
  readonly hashes: readonly string[];
  readonly html: string;
}

// Why: the documents are the site's own prerendered output, whose script elements never hold the
// text `</script>`, so the first closing tag ends each one.
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;

const SOURCE = /\ssrc="([^"]+)"/;

const computeIntegrity = (content: Uint8Array): string =>
  `sha384-${new Bun.CryptoHasher('sha384').update(content).digest('base64')}`;

// Why: a browser matches a CSP hash to a script it loads by address only where the element names the
// file's integrity, so each such script is given it.
const allowDocumentScripts = (
  html: string,
  computeSourceIntegrity: (source: string) => string,
): AllowedDocument => {
  const hashes = new Set<string>();
  const allowed = html.replaceAll(SCRIPT, (script, attributes: string, text: string) => {
    const source = SOURCE.exec(attributes)?.[1];

    if (source === undefined) {
      hashes.add(`sha256-${new Bun.CryptoHasher('sha256').update(text).digest('base64')}`);

      return script;
    }

    const integrity = computeSourceIntegrity(source);

    hashes.add(integrity);

    return `<script${attributes} integrity="${integrity}">${text}</script>`;
  });

  return {
    hashes: [
      ...hashes,
    ],
    html: allowed,
  };
};

export { allowDocumentScripts, computeIntegrity };
