# AlgoLens — Unified Competitive Programming Analytics

AlgoLens puts a student's **Codeforces, LeetCode, AtCoder, CodeChef and GitHub** profiles on one dashboard. You type your username for each site. AlgoLens then fetches your **live public data**: ratings, solved problems, contest history, topics and repositories. It shows the data in tables and charts and tracks a solved-problems goal.

Built with **React 19, React Router 7, Redux Toolkit, the Context API and Recharts**. It is tested with **Vitest and React Testing Library**.

---

## 1. Features

| Feature | Where |
|---|---|
| Sign up, log in, demo account, 7-day session | `/login` |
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

## 3. Project structure

```
src/
├── App.jsx                 routes (all pages lazy-loaded) + providers
├── main.jsx
├── index.css               design system: CSS variables, light/dark themes, responsive layout
├── config/                 platforms list, navigation items, chart colours
├── services/               http helper, auth (localStorage), one file per platform API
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

## 4. State management: why both Redux and Context?

| Redux Toolkit (`src/store`) | Context API (`src/context`) |
|---|---|
| **Data**: connected platforms, API results, goals, practice log | **App-wide UI and session**: the logged-in user, theme, mobile menu, toasts |
| `createAsyncThunk` handles the API life cycle (`pending → fulfilled / rejected`) | Changes rarely, needs no middleware |
| `createSelector` builds memoized totals for the dashboard | Read with `useAuth()` / `useUI()` hooks |

Each user's platforms, goals and practice log are saved in `localStorage` under `algolens_data_<userId>` (see `usePersistUserData`). Different accounts on the same browser never see each other's data.

## 5. React concepts used

- **Routing:** nested routes, `<Outlet/>`, protected routes, dynamic segments (`useParams` for `/platforms/:platformId` and `/settings/:tab`), `useSearchParams` (`/login?mode=register`, `/compare?you=…&friend=…`), redirects with `<Navigate/>`, 404 route.
- **Custom hooks:** `useAsync` (loading/success/error for page-level API calls, with `reload`), `useNow` (a clock for countdowns, with `setInterval` cleanup), `usePersistUserData`, `useMediaQuery`.
- **Redux Toolkit extras:** `prepare` callbacks (`entryAdded` adds an id with `nanoid`), `createSelector` with arguments (practice log search/filter/sort).
- **Hooks:** `useState`, `useEffect` (theme, page title, Escape key), `useRef` (focus the first invalid field, toast timer), `useMemo` (chart data, repository search), `useCallback` (stable handlers for memoized children), `useId` (label ↔ input), `useSyncExternalStore` (media query).
- **Forms with validation:** login/sign-up, platform usernames, goals, profile, password, recommender rating range, compare usernames, practice log entries. Errors appear inline, linked with `aria-describedby`.
- **Performance:** every page is `React.lazy` + `Suspense`. Recharts sits in its own `charts` chunk that only chart pages download. `React.memo` is used on Sidebar, TopBar, PlatformCard and the charts.

## 6. Run locally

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

## 7. Testing

The project has 87 tests in 14 files, with about 74% statement coverage. They cover:

- `utils`: validation rules, goal maths, contest filters and countdowns, recommender, streaks and heatmap calendar
- `services`: each platform API with a fake `fetch` (not found, rate limit, network failure), contests and problem set, and the auth service
- `store`: thunks (success and error), refresh all, remove, load/clear per user, selectors, practice log add/edit/delete/search/sort
- `components`: FormField accessibility and StatusMessage roles
- `pages`: login (validation focus, wrong password, sign-up, demo), platforms (validation, error → Retry → success), goals form, settings (password change, name), contests (error → Retry, empty filter), practice log (validate, add, edit, delete), compare (same-user check), recommender (no Codeforces)
- `routing`: protected redirect, `/settings` → profile tab, dynamic platform id, unknown platform, 404

## 8. Deployment (Vercel)

1. Push the project to GitHub.
2. On vercel.com, choose **Add New → Project**, import the repository and keep the Vite defaults (build `npm run build`, output `dist`).
3. `vercel.json` rewrites every path to `index.html`, so refreshing on `/dashboard` works.

## 9. Known limitations

- Accounts are stored in the browser's `localStorage`. This is fine for a front-end project, but a real product needs a server and hashed passwords.
- The LeetCode, AtCoder and CodeChef APIs are free community services and can be slow or briefly down. The app then shows the error and a Retry button.
- GitHub allows 60 requests per hour per IP without a token.
- Compare, the recommender and the activity heatmap use Codeforces only, because it is the one official API with full submission history.
- AtCoder ratings are not exposed by the API AlgoLens uses, so AtCoder shows solved problems and activity instead.
