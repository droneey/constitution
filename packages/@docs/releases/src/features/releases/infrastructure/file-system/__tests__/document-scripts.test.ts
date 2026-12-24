import { describe, expect, it } from 'bun:test';

import { allowDocumentScripts } from '../document-scripts';

const computeSourceIntegrity = (source: string): string => `sha384-of-${source}`;

describe('allowDocumentScripts', () => {
  it('should allow an inline script by the hash of its text', () => {
    // Act
    const allowed = allowDocumentScripts(
      '<p>a</p><script>run(1, 2)</script>',
      computeSourceIntegrity,
    );

    // Assert
    expect(allowed).toStrictEqual({
      hashes: [
        'sha256-QxEzVOlAPTY0vbKQPypB4nwj9qDs6UhXdKwJx/jBs8c=',
      ],
      html: '<p>a</p><script>run(1, 2)</script>',
    });
  });

  it('should list each hash once and keep every script', () => {
    // Arrange
    const html =
      '<script>a</script><script>a</script><script src="/x.js"></script><script src="/x.js"></script>';

    // Act
    const allowed = allowDocumentScripts(html, computeSourceIntegrity);

    // Assert
    expect(allowed.hashes).toStrictEqual([
      'sha256-ypeBEsobvcr6wjGzmiPcTaeG7/gUfE5yuYB3ha/uSLs=',
      'sha384-of-/x.js',
    ]);
    expect(allowed.html.match(/<script/g)).toHaveLength(4);
  });
});
