import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalog } from '../scripts/validate-data.js';

const genres = [{ slug: 'action', name: 'Action' }];
const okMovie = {
  id: 'm001', title: 'X', year: 2024, genres: ['action'], rating: 'PG-13',
  runtime: 100, synopsis: 's', cast: ['a'],
  poster: 'p.jpg', backdrop: 'b.jpg', video: 'v.mp4', featured: true
};
const fileExists = () => true;

test('valid catalog returns no errors', () => {
  const errors = validateCatalog({ genres, movies: [okMovie] }, fileExists);
  assert.deepEqual(errors, []);
});

test('missing required field is reported', () => {
  const { title, ...noTitle } = okMovie;
  const errors = validateCatalog({ genres, movies: [noTitle] }, fileExists);
  assert.ok(errors.some(e => e.includes('title')));
});

test('unknown genre slug is reported', () => {
  const bad = { ...okMovie, genres: ['nope'] };
  const errors = validateCatalog({ genres, movies: [bad] }, fileExists);
  assert.ok(errors.some(e => e.includes('genre')));
});

test('missing asset file is reported', () => {
  const errors = validateCatalog({ genres, movies: [okMovie] }, () => false);
  assert.ok(errors.some(e => e.includes('p.jpg')));
});
