import { existsSync, readFileSync } from 'node:fs';

const REQUIRED = ['id', 'title', 'year', 'genres', 'rating', 'runtime',
  'synopsis', 'cast', 'poster', 'backdrop', 'video'];

// Pure validator. fileExists is injected so it is testable.
export function validateCatalog(catalog, fileExists) {
  const errors = [];
  const slugs = new Set((catalog.genres || []).map(g => g.slug));
  for (const m of catalog.movies || []) {
    const tag = m.id || '(no id)';
    for (const field of REQUIRED) {
      if (m[field] === undefined || m[field] === null || m[field] === '') {
        errors.push(`${tag}: missing required field "${field}"`);
      }
    }
    for (const g of m.genres || []) {
      if (!slugs.has(g)) errors.push(`${tag}: unknown genre "${g}"`);
    }
    for (const p of [m.poster, m.backdrop, m.video]) {
      if (p && !fileExists(p)) errors.push(`${tag}: asset not found "${p}"`);
    }
  }
  return errors;
}

// CLI entry: run only when executed directly.
const isMain = process.argv[1] && process.argv[1].endsWith('validate-data.js');
if (isMain) {
  const catalog = JSON.parse(readFileSync('data/movies.json', 'utf8'));
  const errors = validateCatalog(catalog, p => existsSync(p));
  if (errors.length) {
    console.error(`Data validation failed (${errors.length}):`);
    for (const e of errors) console.error('  - ' + e);
    process.exit(1);
  }
  console.log(`movies.json OK (${catalog.movies.length} movies).`);
}
