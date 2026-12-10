import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { parse } from 'parse5';

const dist = path.resolve('dist');

function getAttribute(node, name) {
  return node.attrs?.find((attribute) => attribute.name === name)?.value;
}

function visit(node, callback, ancestors = []) {
  callback(node, ancestors);
  for (const child of node.childNodes ?? []) {
    visit(child, callback, [...ancestors, node]);
  }
}

function readPage(relativePath) {
  const html = readFileSync(path.join(dist, relativePath), 'utf8');
  const document = parse(html);
  const nodes = [];
  visit(document, (node, ancestors) => nodes.push({ node, ancestors }));
  return { html, nodes };
}

for (const page of ['index.html', '404.html']) {
  test(`${page} has valid accessible structure and safe links`, () => {
    const { nodes } = readPage(page);
    const elements = nodes.filter(({ node }) => node.tagName);
    const ids = elements.map(({ node }) => getAttribute(node, 'id')).filter(Boolean);

    assert.ok(elements.some(({ node }) => node.tagName === 'main' && getAttribute(node, 'id') === 'main-content'));
    assert.equal(elements.filter(({ node }) => node.tagName === 'h1').length, 1);
    assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');

    for (const { node, ancestors } of elements) {
      if (node.tagName === 'a') {
        assert.ok(!ancestors.some((ancestor) => ancestor.tagName === 'a'), 'anchors cannot be nested');

        const href = getAttribute(node, 'href');
        if (href?.startsWith('#')) {
          assert.ok(ids.includes(href.slice(1)), `fragment target ${href} must exist`);
        }

        if (getAttribute(node, 'target') === '_blank') {
          const rel = (getAttribute(node, 'rel') ?? '').split(/\s+/);
          assert.ok(rel.includes('noopener'), 'new tabs must include rel=noopener');
          assert.ok(rel.includes('noreferrer'), 'new tabs must include rel=noreferrer');
        }
      }

      if (node.tagName === 'img') {
        assert.notEqual(getAttribute(node, 'alt'), undefined, 'images must specify alt text');
      }
    }

    assert.ok(elements.some(({ node }) => node.tagName === 'a' && getAttribute(node, 'href') === '#main-content'));
    assert.equal(
      elements.some(({ node }) => node.tagName === 'nav' && getAttribute(node, 'aria-label') === 'Primary navigation'),
      page === 'index.html',
    );
    if (page === 'index.html') {
      const likeIsland = elements.find(
        ({ node }) => node.tagName === 'astro-island' && getAttribute(node, 'component-url')?.includes('LikeButton'),
      );
      assert.ok(likeIsland, 'the like button should be rendered as an island');
      assert.equal(getAttribute(likeIsland.node, 'client'), 'visible', 'Firebase likes should hydrate on demand');
      assert.ok(
        elements.some(({ node }) => node.tagName === 'button' && getAttribute(node, 'aria-label') === 'Like this site'),
        'the like button should be present in server-rendered HTML',
      );
    }
  });
}

test('home page publishes SEO metadata and its canonical URL', () => {
  const { html } = readPage('index.html');
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.match(html, /<meta property="og:title"/);
  assert.match(html, /<meta name="twitter:card" content="summary"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/terry\.is-a\.dev\/"/);
  assert.match(html, /"@type":"Person"/);
});

test('404 page is excluded from search indexing', () => {
  const { html } = readPage('404.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
  assert.match(html, /Page not found/);
});

test('robots.txt references the generated sitemap', () => {
  const robots = readFileSync(path.join(dist, 'robots.txt'), 'utf8');
  const sitemapFiles = readdirSync(dist).filter((file) => file.startsWith('sitemap') && file.endsWith('.xml'));

  assert.ok(sitemapFiles.length > 0, 'Astro should generate sitemap XML');
  const sitemapContents = sitemapFiles.map((file) => readFileSync(path.join(dist, file), 'utf8')).join('\n');
  assert.match(robots, /Sitemap: https:\/\/terry\.is-a\.dev\/sitemap-index\.xml/);
  assert.match(sitemapContents, /https:\/\/terry\.is-a\.dev\//);
});
