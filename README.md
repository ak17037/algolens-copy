# AlgoLens — Unified Competitive Programming Analytics

AlgoLens puts a student's **Codeforces, LeetCode, AtCoder, CodeChef and GitHub** profiles on one dashboard. You type your username for each site. AlgoLens then fetches your **live public data**: ratings, solved problems, contest history, topics and repositories. It shows the data in tables and charts and tracks a solved-problems goal.

Built with **React 19, React Router 7, Redux Toolkit, the Context API and Recharts**. It is tested with **Vitest and React Testing Library**.

---

## 1. Features

| Feature | Where |
|---|---|
| Profiles on this device: choose a profile, add, remove, switch; hashed passwords, encrypted data, lockout after 5 wrong passwords | `/login` |
| Connect a platform by username, refresh, remove, "use sample profiles" | `/platforms` |
| Scoreboard of all platforms, headline numbers, charts | `/dashboard` |
| Per-platform page with charts (dynamic route) | `/platforms/:platformId` |
| Upcoming Codeforces contests with live countdown and type filter | `/contests` |
| Problem recommender: unsolved problems at your level, weakest topics | `/recommend` |
| Compare two Codeforces users: table + rating and difficulty charts | `/compare?you=…&friend=…` |
| Practice log: add, edit, delete, search, filter and sort solved problems | `/practice-log` |
| Activity heatmap with current and longest streak | Dashboard and `/platforms/codeforces` |
| Solved-problems goal with deadline and weekly pace | `/goals` |
| Profile name, password change, light/dark theme, export or reset data | `/settings/:tab` |
| Page not found | any other URL |

Every page that loads data handles **loading, success, empty and error** states. Errors come with a **Retry** button.

## 2. Data sources (REST APIs)

| Platform | API | Notes |
|---|---|---|
| Codeforces | `codeforces.com/api` (official) | `user.info`, `user.rating`, `user.status` (called one after another to respect the rate limit), plus `contest.list` and `problemset.problems` |
| LeetCode | `alfa-leetcode-api.onrender.com` (community) | LeetCode's own API blocks browsers. The host can be slow to wake up, so the timeout is 30 s |
| AtCoder | `kenkoooo.com/atcoder/atcoder-api` (community) | Solved count, rank, last year's accepted submissions |
| CodeChef | `codechef-api.vercel.app` (community) | Rating, stars, rating history |
| GitHub | `api.github.com` (official) | Limited to 60 requests per hour without login |

All requests go through `src/services/http.js`. Its `fetchJson()` adds a timeout through `AbortController`. Each file in `src/services/platforms/` turns its site's error format into a clear message, such as *No Codeforces user named "x"* or a rate-limit warning.

## 3. Login and security (no server)

AlgoLens has no backend, so profiles live in this browser. Everything uses the browser's built-in **Web Crypto API** (`src/services/crypto.js`), with no libraries.

| What | How | Why |
|---|---|---|
| **Passwords** | Never stored. We store a **PBKDF2-SHA256** hash (100,000 rounds) with a random 16-byte **salt** per profile | A hash is one-way: it can check a password but can't be turned back into it. The salt makes identical passwords hash differently |
| **Profile data** (platforms, goals, practice log) | Encrypted with **AES-GCM** using a random 256-bit **data key** per profile. Stored as `{ v, iv, data }` | Unreadable in DevTools, and one profile can't read another's data. AES-GCM also detects tampering |
| **Data key** | Stored *locked*: encrypted with a key made from the password (PBKDF2, separate salt) | Logging in unlocks it. Changing the password only re-locks the key, so the data doesn't have to be re-encrypted |
| **Wrong passwords** | 5 failures → login locked for 30 seconds | Slows down guessing |
| **Session** | 7 days. The unlocked data key is kept in the session so you stay logged in | Convenience trade-off: while logged in, the key is in `localStorage`. Logging out or switching profile deletes it |
| **Old accounts** | Plain-text accounts from the earlier version are upgraded to a hash on their next login, and their data is encrypted on the next save | Nobody gets locked out |

**Profiles:** the login page lists the profiles saved in this browser. Pick one and type only its password, or use *Add profile* to create one. *Remove* (on the login page) and *Delete profile* (Settings → Your data) both ask for that profile's password first. *Switch profile* in the sidebar logs out and opens the chooser.

**Limits (honest):** this is real password checking, but not server authentication. Profiles don't sync across devices, and clearing browser data deletes them. A production app would add a backend (for example Express + bcrypt + JWT) or an auth provider.

## 4. Project structure

```
src/
├── App.jsx                 routes (all pages lazy-loaded) + providers
├── main.jsx
├── index.css               design system: CSS variables, light/dark themes, responsive layout
├── config/                 platforms list, navigation items, chart colours
├── services/               http helper, crypto (Web Crypto), auth (profiles), one file per platform API
├── store/                  Redux Toolkit: platformsSlice (async thunks), goalsSlice, practiceLogSlice, persistence
├── context/                AuthContext (user session), UIContext (theme, mobile menu, toast)
├── hooks/                  useAuth, useUI, useMediaQuery, useChartTheme, usePersistUserData, useAsync, useNow
├── layouts/                MainLayout (sidebar + header + footer + <Outlet/>), ProtectedRoute
├── components/             Sidebar, TopBar, Brand, FormField, StatusMessage, PlatformCard, Figures, ActivityHeatmap…
│   └── charts/             ChartFrame, RatingChart, MultiRatingChart, BarChartView, GroupedBarChart, DonutChart (Recharts)
├── pages/                  Landing, Login, Dashboard, Platforms, PlatformDetail, Contests, Recommend,
│                           Compare, PracticeLog, Goals, Settings, NotFound
│   ├── platform-details/   one chart view per platform
│   └── settings/           Profile, Security, Appearance, Data tabs
├── utils/                  validation, formatting, goal maths, contests, recommender, activity/streaks
└── test/                   test setup, renderWithProviders, mockFetch
```

## 5. State management: why both Redux and Context?

| Redux Toolkit (`src/store`) | Context API (`src/context`) |
|---|---|
| **Data**: connected platforms, API results, goals, practice log | **App-wide UI and session**: the logged-in user, theme, mobile menu, toasts |
| `createAsyncThunk` handles the API life cycle (`pending → fulfilled / rejected`) | Changes rarely, needs no middleware |
| `createSelector` builds memoized totals for the dashboard | Read with `useAuth()` / `useUI()` hooks |

Each user's platforms, goals and practice log are saved in `localStorage` under `algolens_data_<userId>` (see `usePersistUserData`). Different accounts on the same browser never see each other's data.

## 6. React concepts used

- **Routing:** nested routes, `<Outlet/>`, protected routes, dynamic segments (`useParams` for `/platforms/:platformId` and `/settings/:tab`), `useSearchParams` (`/login?mode=register`, `/compare?you=…&friend=…`), redirects with `<Navigate/>`, 404 route.
- **Custom hooks:** `useAsync` (loading/success/error for page-level API calls, with `reload`), `useNow` (a clock for countdowns, with `setInterval` cleanup), `usePersistUserData`, `useMediaQuery`.
- **Redux Toolkit extras:** `prepare` callbacks (`entryAdded` adds an id with `nanoid`), `createSelector` with arguments (practice log search/filter/sort).
- **Hooks:** `useState`, `useEffect` (theme, page title, Escape key), `useRef` (focus the first invalid field, toast timer), `useMemo` (chart data, repository search), `useCallback` (stable handlers for memoized children), `useId` (label ↔ input), `useSyncExternalStore` (media query).
- **Forms with validation:** login/sign-up, platform usernames, goals, profile, password, recommender rating range, compare usernames, practice log entries. Errors appear inline, linked with `aria-describedby`.
- **Performance:** every page is `React.lazy` + `Suspense`. Recharts sits in its own `charts` chunk that only chart pages download. `React.memo` is used on Sidebar, TopBar, PlatformCard and the charts.

## 7. Run locally

```bash
npm install
npm run dev            # http://localhost:5173
npm run build          # production build in dist/
npm run preview        # serve the build
npm run lint           # oxlint
npm test               # Vitest + React Testing Library
npm run test:coverage  # coverage report in coverage/
npm run format         # Prettier
```

Use **"Try the demo account"** and then **"Use sample profiles"** on the Platforms page to see every chart with real public profiles.

## 8. Testing

The project has 98 tests in 15 files, with about 76% statement coverage. They cover:

- `utils`: validation rules, goal maths, contest filters and countdowns, recommender, streaks and heatmap calendar
- `services`: each platform API with a fake `fetch` (not found, rate limit, network failure), contests and problem set, crypto (hash, encrypt/decrypt, wrong key), and the auth service (no plain-text passwords, lockout, legacy upgrade, password change keeps the data key, remove profile)
- `store`: thunks (success and error), refresh all, remove, load/clear per user, selectors, practice log add/edit/delete/search/sort
- `components`: FormField accessibility and StatusMessage roles
- `pages`: login (validation focus, profile chooser, wrong password, remove profile, sign-up, demo), platforms (validation, error → Retry → success), goals form, settings (password change, name), contests (error → Retry, empty filter), practice log (validate, add, edit, delete), compare (same-user check), recommender (no Codeforces)
- `routing`: protected redirect, `/settings` → profile tab, dynamic platform id, unknown platform, 404

## 9. Deployment (Vercel)

1. Push the project to GitHub.
2. On vercel.com, choose **Add New → Project**, import the repository and keep the Vite defaults (build `npm run build`, output `dist`).
3. `vercel.json` rewrites every path to `index.html`, so refreshing on `/dashboard` works.

## 10. Known limitations

- Profiles are stored in this browser only (hashed and encrypted, see section 3). They don't sync across devices.
- The LeetCode, AtCoder and CodeChef APIs are free community services and can be slow or briefly down. The app then shows the error and a Retry button.
- GitHub allows 60 requests per hour per IP without a token.
- Compare, the recommender and the activity heatmap use Codeforces only, because it is the one official API with full submission history.
- AtCoder ratings are not exposed by the API AlgoLens uses, so AtCoder shows solved problems and activity instead.
