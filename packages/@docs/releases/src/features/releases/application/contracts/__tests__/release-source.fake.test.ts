import { createReleaseCandidate, createReleaseVersion } from '../../../__tests__/releases.fixtures';
import { createReleaseSourceFake } from './release-source.fake';
import { describeReleaseSource } from './release-source.suite';

describeReleaseSource('the release source fake', async () => {
  const candidates = [
    createReleaseCandidate(),
  ];
  const latest = createReleaseVersion('1.2.3');
  const site = new TextEncoder().encode('site');

  return {
    candidates,
    latest,
    site,
    source: createReleaseSourceFake({
      candidates,
      latest,
      sites: new Map([
        [
          latest,
          site,
        ],
      ]),
    }),
  };
});
