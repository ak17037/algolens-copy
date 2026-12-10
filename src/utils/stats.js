// Pure calculation functions (no React), so they are easy to unit-test and explain.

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
  return {
    remaining,
    percent,
    weeksAtCurrentPace: Math.ceil(remaining / weeklyTarget),
    weeksLeft,
    neededPerWeek,
    onTrack: neededPerWeek === null ? null : neededPerWeek <= weeklyTarget
  };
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
  const base = Math.round((rating ?? 1200) / 100) * 100;
  return { min: Math.min(3400, Math.max(800, base - 100)), max: Math.min(3500, base + 300) };
}

// Of the 15 most common topics, the ones where you have solved the fewest problems
export function getFocusTopics(tagCounts = {}, problems = [], limit = 3) {
  const popularity = {};
  for (const p of problems) for (const tag of p.tags) popularity[tag] = (popularity[tag] ?? 0) + 1;
  return Object.entries(popularity)
    .filter(([tag]) => tag !== '*special')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([tag]) => ({ tag, solved: tagCounts[tag] ?? 0 }))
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

// ─── Activity heatmap and streaks. counts = { 'YYYY-MM-DD': number } ───
export const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

// `weeks` columns of 7 days (Sunday → Saturday) ending with this week. Days after today are null.
export function buildCalendar(counts = {}, today = new Date(), weeks = 52) {
  const end = addDays(today, 0);
  const start = addDays(end, -(weeks * 7 - 1) + (6 - end.getDay()));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = addDays(start, w * 7 + d);
      return day > end ? null : { date: dateKey(day), count: counts[dateKey(day)] ?? 0 };
    })
  );
}

// 0 = nothing, 1–4 = darker colours
export const activityLevel = (count) => (count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4);

// Current streak counts back from today (or yesterday, so it isn't "lost" before you practise today)
export function calculateStreaks(counts = {}, today = new Date()) {
  const active = new Set(Object.keys(counts).filter((day) => counts[day] > 0));
  let longest = 0;
  for (const day of active) {
    if (active.has(dateKey(addDays(new Date(`${day}T00:00`), -1)))) continue; // not the start of a run
    let length = 1;
    while (active.has(dateKey(addDays(new Date(`${day}T00:00`), length)))) length++;
    longest = Math.max(longest, length);
  }
  let cursor = active.has(dateKey(today)) ? addDays(today, 0) : addDays(today, -1);
  let current = 0;
  while (active.has(dateKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { current, longest, activeDays: active.size };
}
