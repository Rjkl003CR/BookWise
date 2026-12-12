import type {
  BookPage,
  OpenLibraryBook,
  OpenLibrarySearchDoc,
  OpenLibrarySearchResponse,
  OpenLibraryWorkDetails,
  WorkDetails,
} from '@/types/open-library';

export const OPEN_LIBRARY_PAGE_SIZE = 20;

const SEARCH_FIELDS =
  'key,title,author_name,cover_i,first_publish_year,edition_count,subject,ratings_average';

export function normalizeWorkKey(key: string): string {
  return key.trim().replace(/^\/?works\//, '').replace(/\.json$/, '');
}

export function buildBookCoverUrl(coverId: number | null, size: 'S' | 'M' | 'L' = 'M'): string | null {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : null;
}

export function buildOpenLibrarySearchParams(
  query: string,
  subject?: string,
  sort?: string,
  page = 1,
): Record<string, string | number> {
  const clauses = [query.trim()];
  if (subject?.trim()) {
    const normalizedSubject = subject.trim().replace(/"/g, '');
    clauses.push(`subject:"${normalizedSubject}"`);
  }
  if (!clauses.some(Boolean)) {
    clauses.push('subject:fiction');
  }

  return {
    q: clauses.filter(Boolean).join(' '),
    page,
    limit: OPEN_LIBRARY_PAGE_SIZE,
    fields: SEARCH_FIELDS,
    ...(sort ? { sort } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function mapDocument(value: unknown): OpenLibraryBook | null {
  if (!isRecord(value)) {
    return null;
  }
  const document = value as OpenLibrarySearchDoc;
  if (typeof document.key !== 'string' || !document.key.trim()) {
    return null;
  }

  const numericCover =
    typeof document.cover_i === 'number' && Number.isFinite(document.cover_i)
      ? document.cover_i
      : null;
  const year =
    typeof document.first_publish_year === 'number' &&
    Number.isFinite(document.first_publish_year)
      ? document.first_publish_year
      : null;
  const rating =
    typeof document.ratings_average === 'number' && Number.isFinite(document.ratings_average)
      ? document.ratings_average
      : null;

  return {
    key: normalizeWorkKey(document.key),
    title: typeof document.title === 'string' && document.title.trim() ? document.title : 'Untitled',
    authors: Array.isArray(document.author_name)
      ? document.author_name.filter((author): author is string => typeof author === 'string')
      : [],
    coverId: numericCover,
    firstPublishYear: year,
    editionCount:
      typeof document.edition_count === 'number' && Number.isFinite(document.edition_count)
        ? document.edition_count
        : 0,
    subjects: Array.isArray(document.subject)
      ? document.subject.filter((subject): subject is string => typeof subject === 'string').slice(0, 8)
      : [],
    ratingAverage: rating,
  };
}

export function transformSearchResponse(response: unknown, fallbackPage = 1): BookPage {
  if (!isRecord(response) || !Array.isArray(response.docs)) {
    throw new Error('Open Library returned an invalid search response.');
  }

  const data = response as unknown as OpenLibrarySearchResponse;
  const start =
    typeof data.start === 'number' && data.start >= 0
      ? data.start
      : (fallbackPage - 1) * OPEN_LIBRARY_PAGE_SIZE;
  const page = Math.floor(start / OPEN_LIBRARY_PAGE_SIZE) + 1;
  const total =
    typeof data.num_found === 'number'
      ? data.num_found
      : typeof data.numFound === 'number'
        ? data.numFound
        : 0;
  const books = (data.docs ?? [])
    .map(mapDocument)
    .filter((book): book is OpenLibraryBook => book !== null);

  return { page, total, books };
}

export function getNextBookPage(lastPage: BookPage, lastPageParam: number): number | undefined {
  if (
    lastPage.books.length === 0 ||
    lastPage.books.length < OPEN_LIBRARY_PAGE_SIZE ||
    lastPage.page * OPEN_LIBRARY_PAGE_SIZE >= lastPage.total
  ) {
    return undefined;
  }
  return lastPageParam + 1;
}

export function flattenUniqueBooks(pages: BookPage[] | undefined): OpenLibraryBook[] {
  const seen = new Set<string>();
  const unique: OpenLibraryBook[] = [];

  for (const page of pages ?? []) {
    for (const book of page.books) {
      if (!seen.has(book.key)) {
        seen.add(book.key);
        unique.push(book);
      }
    }
  }

  return unique;
}

export function transformWorkDetails(response: unknown): WorkDetails {
  if (!isRecord(response)) {
    throw new Error('Open Library returned invalid book details.');
  }

  const data = response as unknown as OpenLibraryWorkDetails;
  const description =
    typeof data.description === 'string'
      ? data.description
      : typeof data.description?.value === 'string'
        ? data.description.value
        : null;

  return {
    description,
    subjects: Array.isArray(data.subjects)
      ? data.subjects.filter((subject): subject is string => typeof subject === 'string').slice(0, 20)
      : [],
    firstPublishDate:
      typeof data.first_publish_date === 'string' ? data.first_publish_date : null,
    coverId:
      Array.isArray(data.covers) && typeof data.covers[0] === 'number' ? data.covers[0] : null,
    title: typeof data.title === 'string' ? data.title : null,
  };
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isRecord(error) && 'data' in error && isRecord(error.data)) {
    const message = error.data.message;
    if (typeof message === 'string') {
      return message;
    }
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}
