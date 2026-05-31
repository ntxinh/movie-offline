import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHash } from '../src/router.js';

test('empty hash -> root', () => {
  assert.deepEqual(parseHash(''), { name: 'root', params: {} });
});
test('browse', () => {
  assert.deepEqual(parseHash('#/browse'), { name: 'browse', params: {} });
});
test('genre with slug', () => {
  assert.deepEqual(parseHash('#/genre/action'), { name: 'genre', params: { slug: 'action' } });
});
test('title with id', () => {
  assert.deepEqual(parseHash('#/title/m001'), { name: 'title', params: { id: 'm001' } });
});
test('watch with id', () => {
  assert.deepEqual(parseHash('#/watch/m001'), { name: 'watch', params: { id: 'm001' } });
});
test('search with query', () => {
  assert.deepEqual(parseHash('#/search?q=neon'), { name: 'search', params: { q: 'neon' } });
});
test('my-list', () => {
  assert.deepEqual(parseHash('#/my-list'), { name: 'my-list', params: {} });
});
test('unknown -> notfound', () => {
  assert.deepEqual(parseHash('#/nope/x'), { name: 'notfound', params: {} });
});
test('profiles', () => {
  assert.deepEqual(parseHash('#/profiles'), { name: 'profiles', params: {} });
});
