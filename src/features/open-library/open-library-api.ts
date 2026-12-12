import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import {
  buildOpenLibrarySearchParams,
  getNextBookPage,
  transformSearchResponse,
  transformWorkDetails,
} from '@/utils/open-library';
import type {
  BookPage,
  BookSearchArgs,
  WorkDetails,
} from '@/types/open-library';

export const openLibraryApi = createApi({
  reducerPath: 'openLibraryApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openlibrary.org/' }),
  keepUnusedDataFor: 300,
  endpoints: (build) => ({
    searchBooks: build.infiniteQuery<BookPage, BookSearchArgs, number>({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _allPages, lastPageParam) =>
          getNextBookPage(lastPage, lastPageParam),
      },
      query: ({ queryArg, pageParam }) => {
        const searchParams = new URLSearchParams();
        const parameters = buildOpenLibrarySearchParams(
          queryArg.query,
          queryArg.subject,
          queryArg.sort,
          pageParam,
        );
        for (const [key, value] of Object.entries(parameters)) {
          searchParams.set(key, String(value));
        }

        return `search.json?${searchParams.toString()}`;
      },
      transformResponse: (response: unknown) => transformSearchResponse(response),
    }),
    getWorkDetails: build.query<WorkDetails, string>({
      query: (key) => `works/${encodeURIComponent(key)}.json`,
      transformResponse: (response: unknown) => transformWorkDetails(response),
    }),
  }),
});

export const { useSearchBooksInfiniteQuery, useGetWorkDetailsQuery } = openLibraryApi;
