declare const brand: unique symbol;

type ProjectFolder = string & {
  readonly [brand]: 'ProjectFolder';
};

const checkIsProjectFolder = (text: string): text is ProjectFolder => text.startsWith('/');

const require = (text: string): ProjectFolder => {
  if (!checkIsProjectFolder(text)) {
    // Stryker disable next-line StringLiteral: the message only a person reads
    throw new Error(`A project's folder is read as a relative path: ${text}`);
  }

  return text;
};

const ProjectFolder = {
  require,
};

export { ProjectFolder };
