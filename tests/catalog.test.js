import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getById, getFeatured, byGenre, rowsByGenre, searchMovies } from '../src/catalog.js';

const genres = [{ slug: 'action', name: 'Action' }, { slug: 'drama', name: 'Drama' }];
const movies = [
  { id: 'a', title: 'Alpha', genres: ['action'], featured: true },
  { id: 'b', title: 'Bravo', genres: ['drama'], featured: false },
  { id: 'c', title: 'Alpine', genres: ['action', 'drama'], featured: false }
];
const cat = { genres, movies };

test('getById finds a movie', () => {
  assert.equal(getById(cat, 'b').title, 'Bravo');
});
test('getById returns null for unknown id', () => {
  assert.equal(getById(cat, 'zzz'), null);
});
test('getFeatured returns first featured movie', () => {
  assert.equal(getFeatured(cat).id, 'a');
});
test('byGenre filters by slug', () => {
  assert.deepEqual(byGenre(cat, 'action').map(m => m.id), ['a', 'c']);
});
test('rowsByGenre yields one row per non-empty genre', () => {
  const rows = rowsByGenre(cat);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, 'Action');
  assert.deepEqual(rows[0].movies.map(m => m.id), ['a', 'c']);
});
test('searchMovies is case-insensitive substring on title', () => {
  assert.deepEqual(searchMovies(cat, 'alp').map(m => m.id), ['a', 'c']);
});
test('searchMovies empty query returns nothing', () => {
  assert.deepEqual(searchMovies(cat, '  '), []);
});
