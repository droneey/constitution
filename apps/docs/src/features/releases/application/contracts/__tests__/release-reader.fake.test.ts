import { createReleasesFixture } from '../../../__tests__/releases.fixtures';
import { createReleaseReaderFake } from './release-reader.fake';
import { describeReleaseReader } from './release-reader.suite';

describeReleaseReader('the fake', () =>
  Promise.resolve({
    reader: createReleaseReaderFake(createReleasesFixture()),
    releases: createReleasesFixture(),
  }),
);
