# BookWise 📚

> Discover your next favorite book.

BookWise is a cross-platform Expo / React Native mobile application for discovering books, searching titles by subject or author, and managing a personal reading list with persistent reading progress.



## 1. Project & Assignment Information

| Item | Details |
| --- | --- |
| **Application** | BookWise |
| **Module / Assignment** | IN3210 |
| **Student Index** | 234176 |
| **Domain** | Books & Reading |
| **Assigned Twist** | Infinite Scroll |
| **Platform** | Android / iOS (Expo) |
| **Author** | Chamathka Ranathunga (Faculty of Information Technology, University of Moratuwa) |

---

## 2. Project Description & Problem Statement

### Description
BookWise brings book discovery and personal reading management into a single mobile experience. Users can browse curated and popular books from Open Library, search across millions of records with paginated infinite scrolling, inspect book descriptions and metadata, save books to a personal bookshelf, and track their reading status and completion percentage.

### Problem Statement
Casual and regular readers often rely on separate tools to search for books, remember titles they want to read, and track what they have finished—while many book apps feel cluttered or lose reading state without heavy account setups. BookWise solves this by pairing fast, paginated book discovery from Open Library with a clean, offline-persisted personal bookshelf, secure session handling, and a distraction-free light/dark reading interface.



## 3. Main Features

- **Onboarding & Authentication:** Welcome onboarding flow, Sign In and demo Registration screens powered by DummyJSON with Zod + React Hook Form validation, and demo credential autofill (`emilys` / `emilyspass`).
- **Secure Session Persistence:** Access and refresh tokens are persisted in encrypted device storage via `expo-secure-store`, with automatic token refresh on `401` responses.
- **Home Discovery:** Personalized greeting, quick search bar, featured book highlight, category filtering, popular & classic book shelves, and recently saved books.
- **Explore with Infinite Scroll:** Debounced search (`350ms`), category chips, pull-to-refresh, and continuous paginated loading from Open Library.
- **Book Details:** Cover artwork, authors, publication year, edition count, average rating, synopsis, subject tags, and interactive library/progress controls.
- **Personal Library & Progress Tracking:** Save/remove books, filter by reading status (`Want to read`, `Reading`, `Completed`), and update reading progress percentage (persisted in `AsyncStorage`).
- **Profile & Appearance:** Reading statistics, average progress bar, Light / Dark / System theme support, and quick top-right theme toggle and profile shortcut across protected screens.
- **Resilient UI States:** Dedicated loading indicators, error recovery with retry actions, and empty states throughout the app.

---

## 4. Technology Stack

- **Framework & Runtime:** React Native (`0.88.2`), Expo SDK `58`, React (`19.3.0`)
- **Language:** TypeScript (`~6.0.3`, strict mode)
- **Navigation:** Expo Router (`~58.1.0`, file-based routing with auth/protected route groups)
- **State Management & Data Fetching:** Redux Toolkit (`^2.16.0`) & RTK Query
- **Forms & Validation:** React Hook Form (`^7.93.0`), Zod (`^4.6.7`), `@hookform/resolvers`
- **Storage:** `expo-secure-store` (JWT session tokens), `@react-native-async-storage/async-storage` (library, theme settings, onboarding status)
- **APIs:** DummyJSON API (`https://dummyjson.com/`), Open Library API (`https://openlibrary.org/` & `https://covers.openlibrary.org/`)
- **UI & Media:** `expo-image`, `@expo/vector-icons`, `react-native-safe-area-context`
- **Testing & Quality:** Jest (`~30.5.2`), `jest-expo`, `@testing-library/react-native`, ESLint (`eslint-config-expo`)

---

## 5. Screenshots

### Authentication & Form Validation

| Sign In (Dark Mode) | Validation Errors (Dark Mode) |
| --- | --- |
| ![Sign In Screen in Dark Mode](docs/screenshots/login-dark.jpg) | ![Sign In Validation Errors in Dark Mode](docs/screenshots/login-validation-dark.jpg) |

### Home Screen (Light & Dark Themes)

| Light Mode | Dark Mode |
| --- | --- |
| ![Home Screen in Light Mode](docs/screenshots/home-light.jpg) | ![Home Screen in Dark Mode](docs/screenshots/home-dark.jpg) |

### Explore & Infinite Scroll

| Loading Next Page | Paginating Results | Appended Next Page |
| --- | --- | --- |
| ![Explore Infinite Scroll Loading](docs/screenshots/explore-infinite-scroll-1.jpg) | ![Explore Infinite Scroll Pagination](docs/screenshots/explore-infinite-scroll-2.jpg) | ![Explore Infinite Scroll Loaded](docs/screenshots/explore-infinite-scroll-3.jpg) |

### Book Details (Light & Dark Themes)

| Light Mode | Dark Mode |
| --- | --- |
| ![Book Details in Light Mode](docs/screenshots/book-details-light.jpg) | ![Book Details in Dark Mode](docs/screenshots/book-details-dark.jpg) |

### My Library (Light & Dark Themes)

| Light Mode | Dark Mode |
| --- | --- |
| ![My Library in Light Mode](docs/screenshots/library-light.jpg) | ![My Library in Dark Mode](docs/screenshots/library-dark.jpg) |

---

## 6. Application Architecture & Folder Structure

BookWise follows a **feature-based architecture** separating Expo Router screens (`src/app/`) from domain state, API clients, reusable UI components, and utilities:

```text
BookWise/
├── assets/images/              # App icons, splash artwork, and BookWise background
├── docs/screenshots/           # Application screenshots for documentation
└── src/
    ├── app/                    # Expo Router file-based screens and layouts
    │   ├── _layout.tsx         # Root Redux Provider, ThemeProvider, hydration bootstrap
    │   ├── (auth)/             # Onboarding & unauthenticated routes (welcome, login, register)
    │   └── (protected)/        # Authenticated routes
    │       ├── (tabs)/         # Bottom tab screens (index/Home, explore, library)
    │       ├── book/[key].tsx  # Book Details dynamic route
    │       ├── profile.tsx     # User Profile & reading stats
    │       └── settings.tsx    # Theme & account settings
    ├── components/             # Shared UI (BookCard, SearchBar, HeaderActions, ArtworkBackdrop, etc.)
    ├── constants/              # Color tokens, typography, spacing, glass surface helpers
    ├── features/               # Redux slices and RTK Query APIs by domain
    │   ├── auth/               # auth-api.ts, auth-slice.ts, auth-schemas.ts, auth-events.ts
    │   ├── library/            # library-slice.ts (saved books, status, progress)
    │   ├── onboarding/         # onboarding-slice.ts
    │   ├── open-library/       # open-library-api.ts
    │   └── settings/           # settings-slice.ts (light/dark/system preference)
    ├── hooks/                  # Theme & color-scheme hooks
    ├── services/               # secure-session.ts (Expo SecureStore token persistence)
    ├── store/                  # Redux store configuration and typed hooks
    ├── types/                  # TypeScript types for auth and Open Library models
    ├── utils/                  # Open Library query builders, mappers, navigation helpers
    └── __tests__/              # Jest + React Native Testing Library test suites
```

---

## 7. State Management (Redux Toolkit & RTK Query)

Application state is centralized in `src/store/index.ts` using `configureStore` with typed `useAppDispatch` and `useAppSelector` hooks (`src/store/hooks.ts`):

- **Feature Slices (`createSlice` + `createAsyncThunk`):**
  - `auth` (`auth-slice.ts`): Manages authentication status (`loading`, `unauthenticated`, `authenticated`, `error`), active user profile, and in-memory tokens synced with `SecureStore`.
  - `library` (`library-slice.ts`): Manages saved books, reading status, and reading progress, hydrated from and persisted to `AsyncStorage`.
  - `settings` (`settings-slice.ts`): Manages `themePreference` (`system`, `light`, `dark`) with optimistic UI updates and `AsyncStorage` persistence.
  - `onboarding` (`onboarding-slice.ts`): Tracks whether onboarding has been completed and coordinates post-onboarding routing.
- **RTK Query APIs (`createApi`):**
  - `authApi`: Handles DummyJSON login, current-user session restoration, token refresh, and demo registration.
  - `openLibraryApi`: Caches paginated search results (`keepUnusedDataFor: 300`) and individual work details.

---

## 8. API Integration

### DummyJSON API (`src/features/auth/auth-api.ts`)
- **Base URL:** `https://dummyjson.com/`
- **Endpoints Used:**
  - `POST auth/login` — Authenticates credentials and receives `accessToken` and `refreshToken`.
  - `GET auth/me` — Restores and validates the current user session on startup.
  - `POST auth/refresh` — Exchanges the stored refresh token for fresh tokens.
  - `POST users/add` — Demonstrates user registration validation and payload submission.
- **Automatic Re-authentication (`baseQueryWithReauth`):** Attaches `Authorization: Bearer <token>` on outgoing requests. On a `401` response, it deduplicates concurrent refresh attempts using a shared `refreshInFlight` promise, saves updated tokens to `SecureStore`, and retries the original request (or clears the session if refresh fails).

### Open Library API (`src/features/open-library/open-library-api.ts`)
- **Base URL:** `https://openlibrary.org/`
- **Endpoints Used:**
  - `GET search.json` — Searches books by query, subject, sort order, page number, and `limit=20` with minimal projected fields (`key,title,author_name,cover_i,first_publish_year,edition_count,subject,ratings_average`).
  - `GET works/{key}.json` — Fetches full book descriptions, subjects, cover IDs, and first publish dates for the Book Details screen.
  - **Cover Images:** Resolved via `https://covers.openlibrary.org/b/id/{coverId}-{S|M|L}.jpg`.

---

## 9. Infinite Scroll Implementation

BookWise implements the **Infinite Scroll** requirement across `open-library-api.ts`, `utils/open-library.ts`, and `src/app/(protected)/(tabs)/explore.tsx`:

1. **RTK Query Infinite Pagination:** `openLibraryApi.endpoints.searchBooks` uses `build.infiniteQuery` starting at `initialPageParam: 1`. After each response, `getNextBookPage(lastPage, lastPageParam)` checks whether the page is empty, smaller than `OPEN_LIBRARY_PAGE_SIZE` (`20`), or has reached `lastPage.total`; otherwise it returns `lastPageParam + 1`.
2. **FlatList Scroll Trigger:** `ExploreTabScreen` renders a 2-column `FlatList` with `onEndReached={loadNextPage}` and `onEndReachedThreshold={0.45}` so the next page begins loading before the user hits the bottom.
3. **In-Flight & Duplicate Prevention:**
   - `loadNextPage` checks `!hasNextPage || isFetching || isFetchingNextPage` and tracks a `nextPageInFlight` ref keyed by `${subject}\u0000${submittedSearch}` so fast scrolling or changing search/category filters cannot trigger duplicate or stale page requests.
   - `flattenUniqueBooks` merges pages using a `Set<string>` on normalized `book.key` values to guarantee unique list keys even if Open Library results shift between page requests.
4. **Pagination UX States:** Displays `"Loading more books..."` while fetching the next page, an inline `"Retry"` button if pagination fails (`isFetchNextPageError`), and `"You're all caught up."` when all pages are loaded.

---

## 10. Key Technical Decisions

1. **Separating Token Security (`SecureStore`) from App Data (`AsyncStorage`):**
   Authentication tokens are stored exclusively in encrypted hardware-backed storage via `expo-secure-store` (`src/services/secure-session.ts`), while non-sensitive user preferences (theme, onboarding state) and the saved bookshelf live in `AsyncStorage`. This avoids storing credentials in plain storage while keeping library reads fast.
2. **Deduplicated 401 Token Refresh + Route Guard Isolation:**
   In `auth-api.ts`, concurrent `401` responses share a single `refreshInFlight` promise so multiple simultaneous requests do not trigger racing token refreshes. On the navigation side, `(auth)/_layout.tsx` and `(protected)/_layout.tsx` wait for auth, settings, and onboarding hydration before redirecting, and `(auth)/_layout.tsx` checks `usePathname()` so `/welcome` never redirects to itself.
3. **RTK Query `infiniteQuery` Paired with `flattenUniqueBooks`:**
   Using RTK Query's `build.infiniteQuery` instead of manual page arrays in React state keeps cached pages synchronized per `(query, subject)` key, handles cancellation/refetching automatically, and prevents duplicate `FlatList` keys via `flattenUniqueBooks`.
4. **Shared Glass Backdrop & Consistent Header Actions:**
   Reusable components (`ArtworkBackdrop`, `HeaderActions`, `ScreenTopBar`, and `getGlassSurfaces` in `src/constants/theme.ts`) keep the full-page artwork, light/dark glass contrast, and top-right Theme Toggle + Profile shortcut consistent across all protected screens without duplicating style or Redux logic.

---

## 11. Installation & Setup

### Prerequisites
- Node.js (LTS recommended) and npm
- Expo Go app on Android / iOS (or an Android Emulator / iOS Simulator)

### Steps

1. Clone the repository:
   ```bash
   git clone https://github.com/Rjkl003CR/BookWise.git
   cd BookWise
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

---

## 12. How to Run the Application

Start the Expo development server:

```bash
npx expo start
```

Platform shortcuts:
- `npm run android` — Start and open on Android emulator/device
- `npm run ios` — Start and open on iOS simulator/device
- `npm run web` — Start in web browser
- `npx expo start --tunnel` — Useful when testing on a physical device over Expo Go across restricted Wi-Fi/firewall networks

> **Demo Sign-In:** Use the **"Fill demo credentials"** button on the Sign In screen (`emilys` / `emilyspass`) powered by DummyJSON.

---

## 13. How to Run Tests & Checks

Run the automated Jest test suite (`7` test suites, `30` tests):

```bash
npm test -- --runInBand
```

Run TypeScript typechecking and ESLint:

```bash
npx tsc --noEmit
npx expo lint
```



## 14. Demo Video

- **Demo Video Link:** _[https://drive.google.com/drive/folders/1p-S4TYKZZW5Oaq2lFd-5rzXGIMr4KGk9?usp=drive_link]







## Author

**Chamathka Ranathunga**  
Faculty of Information Technology, University of Moratuwa  
GitHub: [Rjkl003CR](https://github.com/Rjkl003CR)
