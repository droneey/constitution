import { describe, expect, it } from 'bun:test';

import { allowDocumentScripts, computeIntegrity } from '../document-scripts.utils';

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

  it('should bind a script loaded by address to its integrity and allow it by that', () => {
    // Act
    const allowed = allowDocumentScripts(
      '<script type="module" src="/v1/assets/main.js" async></script>',
      computeSourceIntegrity,
    );

    // Assert
    expect(allowed).toStrictEqual({
      hashes: [
        'sha384-of-/v1/assets/main.js',
      ],
      html: '<script type="module" src="/v1/assets/main.js" async integrity="sha384-of-/v1/assets/main.js"></script>',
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

  it('should leave a document with no script as it is', () => {
    // Act
    const allowed = allowDocumentScripts('<p>no scripts</p>', computeSourceIntegrity);

    // Assert
    expect(allowed).toStrictEqual({
      hashes: [],
      html: '<p>no scripts</p>',
    });
  });
});

describe('computeIntegrity', () => {
  it('should give the sha384 of the content in base64', () => {
    // Act
    const integrity = computeIntegrity(new TextEncoder().encode('a'));

    // Assert
    expect(integrity).toBe(
      // biome-ignore lint/security/noSecrets: the published sha384 of the text `a`
      'sha384-VKWbnyKwuAiA2EJ+VIt8I6vYc0huHwNdzpzWl+hRdQM8qojm1XvDXvrgta/TFF8x',
    );
  });
});
