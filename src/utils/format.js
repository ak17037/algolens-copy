// Display helpers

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

// Short text shown next to the rating on each platform
export function getRankLabel(platformId, data) {
  if (platformId === 'codeforces') return capitalize(data.rank);
  if (platformId === 'atcoder') return `#${formatNumber(data.acceptedRank)} by problems solved`;
  if (platformId === 'github') return `${formatNumber(data.followers)} followers`;
  return data.rank ?? '';
}

// Contest countdown: "2d 4h", "3h 20m", "12m" or "Starting now"
export function formatCountdown(ms) {
  if (ms <= 0) return 'Starting now';
  const minutes = Math.floor(ms / 60000);
  const [days, hours, mins] = [Math.floor(minutes / 1440), Math.floor((minutes % 1440) / 60), minutes % 60];
  if (days > 0) return `${days}d ${hours}h`;
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

export const formatDuration = (minutes) =>
  minutes % 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes / 60}h`;
