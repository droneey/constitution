const formatGolden = (texts: Readonly<Record<string, string | undefined>>): string =>
  Object.entries(texts)
    .map(([variant, text]) => `# ${variant}\n${text ?? ''}\n`)
    .join('\n');

const readGoldenFileText = (url: URL): Promise<string> => Bun.file(url).text();

export { formatGolden, readGoldenFileText };
