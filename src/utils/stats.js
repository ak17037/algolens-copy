// Plain calculation functions (no React), so they are easy to test and explain

// ─── Totals across every connected platform ───
export function getSummary(accounts) {
  let connectedCount = 0;
  let totalSolved = 0;
  let totalContests = 0;
  let bestRating = null;
  for (const [platformId, account] of Object.entries(accounts)) {
    const data = account.data;
    if (!data) continue;
    connectedCount++;
    totalSolved += data.solved || 0;
    totalContests += data.contests || 0;
    if (data.rating && (!bestRating || data.rating > bestRating.rating))
      bestRating = { platformId, rating: data.rating };
  }
  return { connectedCount, totalSolved, totalContests, bestRating };
}

// ─── Goals ───
export function calculateGoalProgress({ solved, targetSolved, weeklyTarget, deadline }, today = new Date()) {
  const remaining = Math.max(targetSolved - solved, 0);
  const percent = Math.min(Math.round((solved / targetSolved) * 100), 100);
  let weeksLeft = null;
  let neededPerWeek = null;
  if (deadline) {
    const msLeft = new Date(`${deadline}T23:59:59`) - today;
    weeksLeft = Math.max(Math.ceil(msLeft / (7 * 24 * 3600 * 1000)), 0);
    neededPerWeek = weeksLeft > 0 ? Math.ceil(remaining / weeksLeft) : remaining;
  }
  const onTrack = neededPerWeek === null ? null : neededPerWeek <= weeklyTarget;
  return {
    remaining,
    percent,
    weeksAtCurrentPace: Math.ceil(remaining / weeklyTarget),
    weeksLeft,
    neededPerWeek,
    onTrack
  };
}

// Sum of counts ({ '2026-12-01': 3 }) over the last `days` days
export function countSince(counts = {}, days, today = new Date()) {
  const start = dateKey(addDays(today, -(days - 1)));
  return Object.entries(counts).reduce((sum, [day, count]) => (day >= start ? sum + count : sum), 0);
}

// How much the rating moved in the last `days` days (0 if there is no older contest)
export function ratingChange(history = [], rating, days, today = new Date()) {
  const before = history.filter((h) => h.time < addDays(today, -days).getTime()).at(-1);
  return before ? rating - before.rating : 0;
}

// Practice log entries from the last `days` days (today included)
export function countRecentEntries(entries, days, today = new Date()) {
  const start = addDays(today, -(days - 1));
  return entries.filter((entry) => entry.date >= dateKey(start)).length;
}

// Search, filter and sort the practice log
const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3 };
export function filterLogEntries(entries, { search = '', platform = 'all', sort = 'newest' }) {
  const text = search.trim().toLowerCase();
  const found = entries.filter(
    (e) =>
      (platform === 'all' || e.platform === platform) &&
      (e.title.toLowerCase().includes(text) || e.notes.toLowerCase().includes(text))
  );
  if (sort === 'hardest') return found.sort((a, b) => DIFFICULTY_ORDER[b.difficulty] - DIFFICULTY_ORDER[a.difficulty]);
  return found.sort((a, b) => (sort === 'oldest' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));
}

// ─── Contests ───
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
  return type?.match ? contests.filter((c) => type.match.test(c.name)) : contests;
}

// ─── Problem recommender ───
// Practice range: a bit below to a bit above your rating, rounded to 100
export function getTargetRange(rating) {
  const base = Math.round((rating || 1200) / 100) * 100;
  return { min: Math.min(3400, Math.max(800, base - 100)), max: Math.min(3500, base + 300) };
}

// Of the 15 most common topics, the ones where you have solved the fewest problems
export function getFocusTopics(tagCounts = {}, problems = [], limit = 3) {
  const popularity = {};
  for (const problem of problems) {
    for (const tag of problem.tags) popularity[tag] = (popularity[tag] || 0) + 1;
  }
  return Object.entries(popularity)
    .filter(([tag]) => tag !== '*special')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([tag]) => ({ tag, solved: tagCounts[tag] || 0 }))
    .sort((a, b) => a.solved - b.solved)
    .slice(0, limit);
}

// Unsolved problems in the range (and topic), most-solved first
export function recommendProblems(problems, { min, max, topic = 'any', solvedIds = [], limit = 12 }) {
  const solved = new Set(solvedIds);
  return problems
    .filter((p) => p.rating >= min && p.rating <= max && !solved.has(p.id))
    .filter((p) => topic === 'any' || p.tags.includes(topic))
    .sort((a, b) => b.solvedCount - a.solvedCount)
    .slice(0, limit);
}

// ─── Activity heatmap and streaks. counts looks like { '2026-12-01': 3 } ───
export const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// `weeks` columns of 7 days (Sunday → Saturday) ending with this week. Days after today are null.
export function buildCalendar(counts = {}, today = new Date(), weeks = 52) {
  const start = addDays(today, -(weeks * 7 - 1) + (6 - today.getDay()));
  const calendar = [];
  for (let w = 0; w < weeks; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const day = addDays(start, w * 7 + d);
      week.push(day > today ? null : { date: dateKey(day), count: counts[dateKey(day)] || 0 });
    }
    calendar.push(week);
  }
  return calendar;
}

// 0 = nothing, 1–4 = darker colours
export function activityLevel(count) {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  return count <= 6 ? 3 : 4;
}

// The current streak counts back from today (or yesterday, so it isn't "lost" before you practise today)
export function calculateStreaks(counts = {}, today = new Date()) {
  const active = new Set(Object.keys(counts).filter((day) => counts[day] > 0));
  const nextDay = (day, step) => dateKey(addDays(new Date(`${day}T00:00`), step));
  let longest = 0;
  for (const day of active) {
    if (active.has(nextDay(day, -1))) continue; // not the first day of a run
    let length = 1;
    while (active.has(nextDay(day, length))) length++;
    longest = Math.max(longest, length);
  }
  let cursor = active.has(dateKey(today)) ? today : addDays(today, -1);
  let current = 0;
  while (active.has(dateKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { current, longest, activeDays: active.size };
}
