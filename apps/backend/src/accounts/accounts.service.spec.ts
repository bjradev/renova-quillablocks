import { slugify } from './accounts.service.js';

describe('slugify', () => {
  it.each([
    ['Fundación Ñandú & Río', 'fundacion-nandu-rio'],
    ['  ¡Tambores!  ', 'tambores'],
    ['🌱', 'organizacion'],
    ['a'.repeat(59) + ' b', 'a'.repeat(59)],
  ])('%s', (name, slug) => {
    expect(slugify(name)).toBe(slug);
  });
});
