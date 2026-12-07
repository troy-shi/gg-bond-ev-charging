import test from 'node:test';
import assert from 'node:assert/strict';
import {navigation} from '../src/components/q123-data.js';

const hrefs = html => [...html.matchAll(/href="([^"]*)"/g)].map(m => m[1]);

// The site is served from a subpath on GitHub Pages, so menu links must be relative.
test('home page menu links are relative to the site root', () => {
  const links = hrefs(navigation('home'));
  assert.equal(links.length, 9);
  assert.deepEqual(links, ['./', './questions/intro', ...[1, 2, 3, 4, 5, 6, 7].map(n => `./questions/q${n}`)]);
});

test('question page menu links climb one level', () => {
  for (const page of ['intro', 'q1', 'q7']) {
    const links = hrefs(navigation(page));
    assert.deepEqual(links, ['../', '../questions/intro', ...[1, 2, 3, 4, 5, 6, 7].map(n => `../questions/q${n}`)]);
  }
});

test('no menu link starts at the domain root', () => {
  for (const page of ['home', 'intro', 'q4']) assert.ok(hrefs(navigation(page)).every(h => !h.startsWith('/')));
});
