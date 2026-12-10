import { CalendarClock, LayoutDashboard, Lightbulb, Link2, NotebookPen, Settings, Target, Users } from 'lucide-react';

// num is the small index shown in the sidebar and header (as in the original design)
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
