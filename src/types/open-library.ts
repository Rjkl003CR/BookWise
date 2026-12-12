export type OpenLibrarySearchDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  edition_count?: number;
  subject?: string[];
  ratings_average?: number;
};

export type OpenLibrarySearchResponse = {
  start?: number;
  num_found?: number;
  numFound?: number;
  docs?: OpenLibrarySearchDoc[];
};

export type OpenLibraryBook = {
  key: string;
  title: string;
  authors: string[];
  coverId: number | null;
  firstPublishYear: number | null;
  editionCount: number;
  subjects: string[];
  ratingAverage: number | null;
};

export type BookPage = {
  page: number;
  total: number;
  books: OpenLibraryBook[];
};

export type BookSearchArgs = {
  query: string;
  subject?: string;
  sort?: string;
};

export type OpenLibraryWorkDetails = {
  description?: string | { value?: string };
  subjects?: string[];
  first_publish_date?: string;
  covers?: number[];
  title?: string;
};

export type WorkDetails = {
  description: string | null;
  subjects: string[];
  firstPublishDate: string | null;
  coverId: number | null;
  title: string | null;
};
