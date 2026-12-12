import { describe, expect, it } from '@jest/globals';

import {
  buildOpenLibrarySearchParams,
  flattenUniqueBooks,
  getNextBookPage,
  transformSearchResponse,
  transformWorkDetails,
} from '@/utils/open-library';

describe('Open Library response handling', () => {
  it('builds a paginated search and applies the subject filter', () => {
    expect(buildOpenLibrarySearchParams('  Ursula Le Guin ', 'Fantasy', undefined, 2)).toMatchObject({
      q: 'Ursula Le Guin subject:"Fantasy"',
      page: 2,
      limit: 20,
    });
  });

  it('transforms API documents and ignores documents without work keys', () => {
    const page = transformSearchResponse({
      start: 0,
      num_found: 25,
      docs: [
        {
          key: '/works/OL1W',
          title: 'A Wizard of Earthsea',
          author_name: ['Ursula K. Le Guin'],
          cover_i: 123,
          first_publish_year: 1968,
          edition_count: 7,
          subject: ['Fantasy'],
          ratings_average: 4.2,
        },
        { title: 'Invalid record' },
      ],
    });

    expect(page.page).toBe(1);
    expect(page.total).toBe(25);
    expect(page.books).toHaveLength(1);
    expect(page.books[0]).toMatchObject({
      key: 'OL1W',
      title: 'A Wizard of Earthsea',
      authors: ['Ursula K. Le Guin'],
      coverId: 123,
      firstPublishYear: 1968,
    });
  });

  it('requests further pages only while results remain and deduplicates work keys', () => {
    const firstPage = transformSearchResponse({
      start: 0,
      num_found: 40,
      docs: Array.from({ length: 20 }, (_, index) => ({
        key: `/works/OL${index}W`,
        title: `Book ${index}`,
      })),
    });
    const secondPage = transformSearchResponse({
      start: 20,
      num_found: 40,
      docs: [
        { key: '/works/OL19W', title: 'Duplicate' },
        ...Array.from({ length: 19 }, (_, index) => ({
          key: `/works/OL${index + 20}W`,
          title: `Book ${index + 20}`,
        })),
      ],
    });

    expect(getNextBookPage(firstPage, 1)).toBe(2);
    expect(getNextBookPage(secondPage, 2)).toBeUndefined();
    expect(flattenUniqueBooks([firstPage, secondPage])).toHaveLength(39);
  });

  it('accepts both string and object descriptions', () => {
    expect(transformWorkDetails({ description: { value: 'A story.' } }).description).toBe(
      'A story.',
    );
    expect(() => transformSearchResponse(null)).toThrow('invalid search response');
  });
});
