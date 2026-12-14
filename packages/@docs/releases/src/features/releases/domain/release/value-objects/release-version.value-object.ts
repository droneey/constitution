import { LAST_UNSERVED_RELEASE } from '../constants';

declare const brand: unique symbol;

type ReleaseVersion = string & {
  readonly [brand]: 'ReleaseVersion';
};

const TAG_PREFIX = 'v';
const VERSION = /^\d+\.\d+\.\d+$/u;

const versionOrder = new Intl.Collator('en', {
  numeric: true,
});

const checkIsReleaseVersion = (text: string): text is ReleaseVersion => VERSION.test(text);

const parse = (text: string): ReleaseVersion | undefined =>
  checkIsReleaseVersion(text) ? text : undefined;

const parseTag = (tag: string): ReleaseVersion | undefined =>
  tag.startsWith(TAG_PREFIX) ? parse(tag.slice(TAG_PREFIX.length)) : undefined;

const compareNewestFirst = (left: ReleaseVersion, right: ReleaseVersion): number =>
  versionOrder.compare(right, left);

const checkIsServed = (version: ReleaseVersion): boolean =>
  versionOrder.compare(version, LAST_UNSERVED_RELEASE) > 0;

const ReleaseVersion = {
  checkIsServed,
  compareNewestFirst,
  parse,
  parseTag,
};

export { ReleaseVersion };
