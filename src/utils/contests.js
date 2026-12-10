// Contest helpers for the Contests page

export const CONTEST_TYPES = [
  { id: 'all', label: 'All' },
  { id: 'div1', label: 'Div. 1', match: /div\.\s*1(?!\d)/i },
  { id: 'div2', label: 'Div. 2', match: /div\.\s*2/i },
  { id: 'div3', label: 'Div. 3', match: /div\.\s*3/i },
  { id: 'div4', label: 'Div. 4', match: /div\.\s*4/i },
  { id: 'educational', label: 'Educational', match: /educational/i }
];

export function filterContests(contests, typeId) {
  const type = CONTEST_TYPES.find((t) => t.id === typeId);
  if (!type?.match) return contests;
  return contests.filter((c) => type.match.test(c.name));
}

// "2d 4h", "3h 20m", "12m", or "Starting now"
export function formatCountdown(ms) {
  if (ms <= 0) return 'Starting now';
  const minutes = Math.floor(ms / 60000);
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = minutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}
