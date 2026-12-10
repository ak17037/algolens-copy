import { CalendarClock, LayoutDashboard, Lightbulb, Link2, NotebookPen, Settings, Target, Users } from 'lucide-react';

// The five supported platforms. `color` is used for charts, dots and card borders.
export const PLATFORMS = [
  {
    id: 'codeforces',
    name: 'Codeforces',
    color: '#257de0',
    sampleHandle: 'tourist',
    source: 'Official Codeforces API',
    url: 'https://codeforces.com/profile/'
  },
  {
    id: 'leetcode',
    name: 'LeetCode',
    color: '#f47230',
    sampleHandle: 'lee215',
    source: 'alfa-leetcode-api (community)',
    url: 'https://leetcode.com/u/'
  },
  {
    id: 'atcoder',
    name: 'AtCoder',
    color: '#00b894',
    sampleHandle: 'chokudai',
    source: 'AtCoder Problems API (community)',
    url: 'https://atcoder.jp/users/'
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    color: '#6a4ce2',
    sampleHandle: 'gennady.korotkevich',
    source: 'codechef-api (community)',
    url: 'https://www.codechef.com/users/'
  },
  {
    id: 'github',
    name: 'GitHub',
    color: '#ee7fac',
    sampleHandle: 'torvalds',
    source: 'Official GitHub API',
    url: 'https://github.com/'
  }
];

export const getPlatform = (id) => PLATFORMS.find((p) => p.id === id);

// LeetCode easy / medium / hard colours
export const DIFFICULTY_COLORS = { Easy: '#00b894', Medium: '#f2a600', Hard: '#6a4ce2' };

// Sidebar links. `num` is the small index shown in the sidebar and the top bar.
export const NAV_ITEMS = [
  { path: '/dashboard', num: '01', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/platforms', num: '02', label: 'Platforms', icon: Link2 },
  { path: '/contests', num: '03', label: 'Contests', icon: CalendarClock },
  { path: '/recommend', num: '04', label: 'Recommender', icon: Lightbulb },
  { path: '/compare', num: '05', label: 'Compare', icon: Users },
  { path: '/practice-log', num: '06', label: 'Practice log', icon: NotebookPen },
  { path: '/goals', num: '07', label: 'Goals', icon: Target },
  { path: '/settings', num: '08', label: 'Settings', icon: Settings }
];
