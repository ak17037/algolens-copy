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
| Compare two Codeforces **or LeetCode** users: table + rating and difficulty charts | `/compare?site=leetcode&you=…&friend=…` |
| Practice log: add, delete, search, filter and sort solved problems | `/practice-log` |
| Activity heatmap with current and longest streak | Dashboard and `/platforms/codeforces` |
| Solved-problems goal with deadline and weekly pace | `/goals` |
| Profile name, password change, export data, delete profile (theme toggle is in the top bar) | `/settings` |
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

All requests go through `src/services/http.js`. Its `fetchJson()` adds a timeout through `AbortController`. `src/services/platforms.js` has one function per site; each turns its site's error format into a clear message, such as *No Codeforces user named "x"* or a rate-limit warning.

## 3. Login and security (no server)

AlgoLens has no backend, so profiles live in this browser. Everything uses the browser's built-in **Web Crypto API** (`src/services/crypto.js`), with no libraries.

| What | How | Why |
|---|---|---|
| **Passwords** | Never stored. We store a **PBKDF2-SHA256** hash (100,000 rounds) with a random 16-byte **salt** per profile | A hash is one-way: it can check a password but can't be turned back into it. The salt makes identical passwords hash differently |
| **Profile data** (platforms, goals, practice log) | Encrypted with **AES-GCM**. Stored as `{ iv, data }` | Unreadable in DevTools, and one profile can't read another's data. AES-GCM also detects tampering |
| **Data key** | Made from the password with PBKDF2 and a second salt (`keySalt`). Never stored on its own | Only the right password gives the right key. Changing the password decrypts the data and encrypts it again with the new key |
| **Wrong passwords** | 5 failures → login locked for 30 seconds | Slows down guessing |
| **Session** | 7 days. The unlocked data key is kept in the session so you stay logged in | Convenience trade-off: while logged in, the key is in `localStorage`. Logging out or switching profile deletes it |
| **Older profiles** | Profiles made by the previous version are upgraded once, on their next login (`upgradeOldProfile`) | Nobody loses their data |

**Profiles:** the login page lists the profiles saved in this browser. Pick one and type only its password, or use *Add profile* to create one. *Remove* (on the login page) and *Delete profile* (Settings) both ask for that profile's password first. *Switch profile* in the sidebar logs out and opens the chooser.

**Limits (honest):** this is real password checking, but not server authentication. Profiles don't sync across devices, and clearing browser data deletes them. A production app would add a backend (for example Express + bcrypt + JWT) or an auth provider.

## 4. Project structure

```
src/
├── App.jsx                 routes (every page lazy-loaded), providers, 404 page
├── main.jsx
├── index.css               all styles: colour variables, light/dark themes, responsive layout
├── config/platforms.js     the five platforms (name, colour, API source) and the sidebar links
├── services/
│   ├── http.js             fetchJson() with timeout, ApiError
│   ├── platforms.js        one fetch function per site + contests + problem set
│   ├── crypto.js           PBKDF2 hashing and AES-GCM encryption (Web Crypto API)
│   └── auth.js             profiles, sessions, lockout, encrypted profile data
├── store/                  Redux Toolkit: platformsSlice (async thunks), goalsSlice, practiceLogSlice
├── context/                AuthContext (session), UIContext (theme, menu, toast), contexts.js (useAuth, useUI)
├── hooks/                  useForm, useAsync, usePersistUserData
├── layouts/                MainLayout (sidebar + top bar + <Outlet/>), ProtectedRoute
├── components/             Sidebar, TopBar, Brand, FormField, StatusMessage, PageHeader, PlatformCard,
│                           ProfileChooser, ActivityHeatmap, Toast, ThemeToggle, Charts (all Recharts charts)
├── pages/                  Landing, Login, Dashboard, Platforms, PlatformDetail, Contests, Recommend,
│                           Compare, PracticeLog, Goals, Settings
├── utils/                  validation.js, format.js, stats.js (goals, recommender, streaks, contests)
└── test/                   test setup, renderWithProviders, mockFetch
```

The whole `src` folder is under 4,000 lines (about 3,500 of app code and 450 of tests), in 54 files.

## 5. State management: why both Redux and Context?

| Redux Toolkit (`src/store`) | Context API (`src/context`) |
|---|---|
| **Data**: connected platforms, API results, goals, practice log | **App-wide UI and session**: the logged-in user, theme, mobile menu, toasts |
| `createAsyncThunk` handles the API life cycle (`pending → fulfilled / rejected`) | Changes rarely, needs no middleware |
| `createSelector` builds memoized totals for the dashboard | Read with `useAuth()` / `useUI()` hooks |

Each user's platforms, goals and practice log are saved in `localStorage` under `algolens_data_<userId>` (encrypted, see `usePersistUserData` and section 3). Different accounts on the same browser never see each other's data.

## 6. React concepts used

- **Routing:** nested routes, `<Outlet/>`, protected routes, a dynamic segment (`useParams` for `/platforms/:platformId`), `useSearchParams` (`/login?mode=register`, `/compare?site=…&you=…&friend=…`), redirects with `<Navigate/>`, 404 route.
- **Custom hooks:** `useForm` (controlled inputs + validation for every form), `useAsync` (loading/success/error for page-level API calls, with `reload`), `usePersistUserData` (load and save encrypted data).
- **Redux Toolkit extras:** `prepare` callbacks (`entryAdded` adds an id with `nanoid`), `createSelector` with arguments (practice log search/filter/sort).
- **Hooks:** `useState`, `useEffect` (theme, page title, contest countdown timer with cleanup), `useRef` (focus the password box, toast timer, save queue), `useMemo` (chart data, heatmap), `useCallback` (stable handlers for memoized children), `useId` (label ↔ input), `useContext`.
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

The project has 27 tests in 4 files, with about 64% statement coverage. They cover:

- `utils`: validation rules, goal maths, recommender, heatmap calendar and streaks, contest filter, formatting
- `services`: crypto (salted hash, encrypt/decrypt, wrong key fails), auth (no plain-text password, login errors, lockout, password change keeps the data, remove profile), Codeforces and LeetCode APIs with a fake `fetch` (success, unknown user, network failure)
- `store`: platform thunk (loading → success / error), summary selector, practice log add/filter/sort/remove, load and clear per user
- `pages`: protected redirect, 404, login errors and focus, sign-up, profile chooser remove, platform connect with API error, goal form, LeetCode compare

## 9. Deployment (Vercel)

1. Push the project to GitHub.
2. On vercel.com, choose **Add New → Project**, import the repository and keep the Vite defaults (build `npm run build`, output `dist`).
3. `vercel.json` rewrites every path to `index.html`, so refreshing on `/dashboard` works.

## 10. Known limitations

- Profiles are stored in this browser only (hashed and encrypted, see section 3). They don't sync across devices.
- The LeetCode, AtCoder and CodeChef APIs are free community services and can be slow or briefly down. The app then shows the error and a Retry button.
- GitHub allows 60 requests per hour per IP without a token.
- The recommender and the activity heatmap use Codeforces only, because it is the one official API with full submission history. Compare supports Codeforces and LeetCode.
- AtCoder ratings are not exposed by the API AlgoLens uses, so AtCoder shows solved problems and activity instead.
