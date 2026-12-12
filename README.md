# BookWise 📚

### Discover your next favourite book.

BookWise is a mobile book discovery and reading management application

## 1. Project Information

| Item           | Details         |
| -------------- | --------------- |
| Application    | BookWise        |
| Student Index  | 234176          |
| Domain         | Books & Reading |
| Assigned Twist | Infinite Scroll |
| Platform       | Android / iOS   |

## 2. Key Features

- User authentication using DummyJSON API.
- Secure authentication token storage using Expo SecureStore.
- Discover and search books using Open Library API.
- View detailed book information.
- Save and manage favourite books.
- Track reading status and progress.
- Infinite scrolling with paginated API requests.
- Loading, error, and empty states.
- Light, Dark, and System themes.

## 3. Technology Stack

- React Native and Expo
- TypeScript
- Expo Router
- Redux Toolkit and RTK Query
- DummyJSON API
- Open Library API
- Expo SecureStore
- AsyncStorage
- Jest

## 5. Architecture

The application follows a feature-based architecture.

```text
src/
├── app/          # Screens and navigation
├── components/   # Reusable UI components
├── features/     # Application features
├── services/     # Secure session storage
├── store/        # Redux store and hooks
├── types/        # TypeScript types
├── utils/        # Helper functions
└── __tests__/    # Automated tests
```

## 6. Key Technical Decisions

1. **Feature-based architecture:** Keeps application features modular and maintainable.
2. **SecureStore:** Stores authentication tokens securely instead of using AsyncStorage.
3. **Redux Toolkit:** Manages shared application state, while RTK Query handles API data fetching and caching.
4. **Infinite Scroll:** Uses pagination and duplicate prevention for continuous book discovery.

## 7. Setup and Installation

Clone the repository:

```bash
git clone https://github.com/Rjkl003CR/BookWise.git
cd BookWise
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npx expo start
```

## Author

**Chamathka Ranathunga**  
Faculty of Information Technology  
University of Moratuwa

GitHub: [Rjkl003CR](https://github.com/Rjkl003CR)
