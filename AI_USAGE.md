# AI Usage Declaration — BookWise (IN3210)

**Student Index:** 234176  
**Project:** BookWise (Expo / React Native Mobile Application)  

---

## 1. AI Tools Used

- **Antigravity IDE AI Coding Agent (Gemini):** Used inside the workspace for code inspection, debugging, UI/navigation refactoring, Jest test creation, and documentation structuring.
- **ChatGPT:** Used as a secondary reference for discussing React Native / Expo Router architecture concepts, reviewing assignment requirements, and clarifying documentation structure.

All AI suggestions were reviewed line-by-line, tested locally with TypeScript, ESLint, and Jest, and verified on a physical Android device via Expo Go before keeping any changes.

---

## 2. Tasks Where AI Was Assisted

1. **Navigation & Auth Debugging:** Diagnosing the onboarding redirect loop in `src/app/(auth)/_layout.tsx` and troubleshooting Expo Go QR/bundler connection issues.
2. **UI & Theme Polishing:** Integrating `assets/images/BookWise-background.png` as a fixed full-page backdrop (`ArtworkBackdrop.tsx`), adding glass-layered surface tokens (`getGlassSurfaces` in `src/constants/theme.ts`), and refactoring the top-right Theme Toggle and Profile actions into a shared `HeaderActions` component across protected screens.
3. **Navigation Restructuring:** Moving `profile.tsx` out of the bottom tab group into the `(protected)` Stack navigator so bottom navigation keeps only Home, Explore, and My Library.
4. **Automated Testing:** Writing unit and component tests (`src/__tests__/auth-layout.test.tsx`, `src/__tests__/home-header.test.tsx`) to verify route guards, theme switching, and header actions.
5. **Documentation:** Organizing app screenshots under `docs/screenshots/` and updating `README.md` to cover architecture, Redux Toolkit / RTK Query state management, API integration, and infinite scroll details.

---

## 3. How AI-Generated Suggestions Were Integrated

Rather than pasting generated snippets directly into the codebase, AI outputs were integrated through the following verification workflow:

1. **Inspect Before Editing:** Checked existing route files, Redux slices, and installed package versions (`expo ~58.1.3`, `react-native 0.88.2`, `expo-router ~58.1.0`) before applying changes so edits matched the project's feature-based structure and `AGENTS.md` guidelines.
2. **Avoid Duplication:** Extracted shared logic into reusable modules (`ArtworkBackdrop`, `HeaderActions`, `ScreenTopBar`, and `getGlassSurfaces`) instead of repeating styles or Redux dispatches across screens.
3. **Automated Verification After Every Change:** Ran `npx tsc --noEmit`, `npx expo lint`, and `npm test -- --runInBand` after each change to catch type mismatches, unused imports, or failing test cases immediately.
4. **Device Testing on Android (Expo Go):** Verified real-device rendering, Light/Dark theme switching, form validation, Book Details, My Library persistence, and Open Library infinite scroll on a physical phone, capturing screenshots of the verified app.

---

## 4. Examples of Correcting or Changing AI Output

### Example 1: Fixing the Onboarding Redirect Loop & Post-Onboarding Route Race (`src/app/(auth)/_layout.tsx`)
- **Initial AI / Generated Behavior:**  
  `AuthLayout` originally checked `if (!onboardingCompleted) return <Redirect href="/welcome" />;` unconditionally, and also redirected `authStatus === 'error'` back to `/(protected)/(tabs)`.
- **Problem Found During Review:**  
  1. `welcome.tsx` is inside the `(auth)` route group, so rendering `<Redirect href="/welcome" />` inside `AuthLayout` caused `/welcome` to redirect to itself in an infinite loop instead of rendering `<Stack />`.  
  2. Redirecting `authStatus === 'error'` back to `/(protected)/(tabs)` prevented users from tapping **"Go to sign in"** when session restoration failed.  
  3. Simply adding a redirect from `/welcome` to `/login` once `onboardingCompleted` became `true` would race with **"Get Started"** (`router.replace('/register')`) on `welcome.tsx`.
- **How It Was Corrected:**  
  - Removed the `authStatus === 'error'` redirect to `/(protected)/(tabs)`.
  - Added a route check (`const isWelcomeRoute = usePathname() === '/welcome'`) so `/welcome` renders `<Stack />` when onboarding is incomplete and only non-welcome `(auth)` routes redirect to `/welcome`.
  - Extended `completeOnboarding` in `src/features/onboarding/onboarding-slice.ts` to record an optional `nextRoute` (`'/login' | '/register'`), ensuring **"Get Started"** navigates cleanly to `/register` while returning users default to `/login`.

### Example 2: Moving `profile.tsx` Out of `(tabs)` When Removing the Profile Tab (`src/components/app-tabs.tsx` & `src/app/(protected)/profile.tsx`)
- **Initial AI Suggestion:**  
  Removing the `profile` item from `tabItems` in `app-tabs.tsx` and `app-tabs.web.tsx` while keeping `profile.tsx` inside `src/app/(protected)/(tabs)/`.
- **Problem Found During Review:**  
  Inspecting `node_modules/expo-router/build/ui/Tabs.js` and `common.js` (`useTriggersToScreens`) showed that `expo-router/ui` `Tabs` only registers routes that have a `<TabTrigger>` inside `<TabList>`. Leaving `profile.tsx` inside `(tabs)/` without a trigger would break `/profile` navigation, and keeping it inside `(tabs)/` meant `profile.tsx` also lacked a Back action.
- **How It Was Corrected:**  
  Moved `profile.tsx` to `src/app/(protected)/profile.tsx`, registered `<Stack.Screen name="profile" />` in `src/app/(protected)/_layout.tsx`, reused `ScreenTopBar` to provide a `Back` button alongside `HeaderActions`, and guarded `HeaderActions` (`pathname !== '/profile'`) so tapping the Profile avatar while already on `/profile` does not push duplicate stack entries.

### Example 3: Home Screen Background Scope & Contrast Polish (`src/app/(protected)/(tabs)/index.tsx`, `src/components/ArtworkBackdrop.tsx`)
- **Initial AI Suggestion:**  
  First placed `BookWise-background.png` inside a hero-only card, and in the subsequent full-page pass used a darker `0.64–0.78` overlay with reduced-opacity text (`rgba(237, 243, 244, 0.88)`). Also used `StyleSheet.absoluteFillObject`, which failed TypeScript validation against React Native `0.88.2` (`TS2551: Property 'absoluteFillObject' does not exist...`).
- **How It Was Corrected:**  
  Replaced `StyleSheet.absoluteFillObject` with `StyleSheet.absoluteFill`, reduced the backdrop overlay to `0.35` (light) / `0.50` (dark) so the artwork stays clearly visible behind the entire scrollable Home screen, and placed content sections on `90%` warm-cream/charcoal translucent glass surfaces (`getGlassSurfaces`) with solid, full-opacity theme text colors for readable contrast in both Light and Dark modes.
