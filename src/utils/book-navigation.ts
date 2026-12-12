import type { Href } from 'expo-router';

import type { OpenLibraryBook } from '@/types/open-library';

export function getBookDetailsHref(book: OpenLibraryBook): Href {
  return {
    pathname: '/(protected)/book/[key]',
    params: {
      key: book.key,
      title: book.title,
      authors: JSON.stringify(book.authors),
      coverId: book.coverId === null ? '' : String(book.coverId),
      firstPublishYear:
        book.firstPublishYear === null ? '' : String(book.firstPublishYear),
      editionCount: String(book.editionCount),
      subjects: JSON.stringify(book.subjects),
      ratingAverage: book.ratingAverage === null ? '' : String(book.ratingAverage),
    },
  };
}
