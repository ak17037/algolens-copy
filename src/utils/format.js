// Small functions that turn values into text for the screen

export const formatNumber = (value) =>
  value === null || value === undefined ? '—' : Number(value).toLocaleString('en');

export const formatDate = (time) =>
  new Date(time).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' });

// "5 min ago", "3 h ago", "2 d ago"
export function formatRelative(time, now = Date.now()) {
  if (!time) return 'never';
  const minutes = Math.round((now - time) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)} h ago`;
  return `${Math.round(minutes / 1440)} d ago`;
}

// "candidate master" → "Candidate master"
export const capitalize = (text) => (text ? text[0].toUpperCase() + text.slice(1) : '');

// "Asha Rao" → "AR"
export const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

// "Good morning" before 12, "Good afternoon" before 5 pm, then "Good evening"
export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

// Short text shown next to the rating on each platform
export function getRankLabel(platformId, data) {
  if (platformId === 'codeforces') return capitalize(data.rank);
  if (platformId === 'atcoder') return `#${formatNumber(data.acceptedRank)} by problems solved`;
  if (platformId === 'github') return 'public repositories';
  return data.rank || '';
}

// CSS class that colours a rating like the site does (see .rank-* in index.css)
export function getRankClass(platformId, data) {
  if (platformId === 'codeforces' && data.rating) {
    const steps = [
      [2400, 'red'],
      [2100, 'orange'],
      [1900, 'violet'],
      [1600, 'blue'],
      [1400, 'cyan'],
      [1200, 'green']
    ];
    const step = steps.find(([min]) => data.rating >= min);
    return `rank-${step ? step[1] : 'gray'}`;
  }
  if (platformId === 'codechef' && data.rank) {
    const colours = ['gray', 'gray', 'green', 'blue', 'violet', 'yellow', 'orange', 'red'];
    return `rank-${colours[parseInt(data.rank, 10)] || 'gray'}`;
  }
  return platformId === 'leetcode' ? 'rank-orange' : '';
}

// Contest countdown: "2d 4h", "3h 20m", "12m" or "Starting now"
export function formatCountdown(ms) {
  if (ms <= 0) return 'Starting now';
  const minutes = Math.floor(ms / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export const formatDuration = (minutes) =>
  minutes % 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes / 60}h`;
