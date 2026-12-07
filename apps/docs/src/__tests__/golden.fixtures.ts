// Why: `UPDATE_GOLDEN=1` rewrites the file from what a case rendered, so a changed rendering is
// reviewed as the file's diff; the file ends in the newline every file of the repository ends with.
export const readGolden = async (url: URL, rendered: string): Promise<string> => {
  if (process.env.UPDATE_GOLDEN === '1') {
    await Bun.write(url, `${rendered}\n`);
  }

  return (await Bun.file(url).text()).replace(/\n$/u, '');
};
