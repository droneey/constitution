// Why: the sites of the releases up to this one write markup from strings, which the host's Trusted
// Types policy blocks, so they are not served.
const LAST_UNSERVED_RELEASE = '0.95.0';

// Why: each kept release is a whole site unpacked into the image, so their number is bounded.
const MAX_KEPT_RELEASES = 100;

export { LAST_UNSERVED_RELEASE, MAX_KEPT_RELEASES };
