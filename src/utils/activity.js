// Activity heatmap + streaks from { 'YYYY-MM-DD': count } data

const DAY_MS = 24 * 60 * 60 * 1000;

export function dateKey(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/**
 * The last `weeks` weeks as columns of 7 days (Sunday → Saturday), ending with today's week.
 * Days after today are null so the grid stays rectangular.
 */
export function buildCalendar(countsByDay = {}, today = new Date(), weeks = 26) {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const start = new Date(end.getTime() - (weeks * 7 - 1 - (6 - end.getDay())) * DAY_MS);

  const columns = [];
  for (let w = 0; w < weeks; w++) {
    const column = [];
    for (let d = 0; d < 7; d++) {
      const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + d);
      if (day > end) {
        column.push(null);
      } else {
        const key = dateKey(day);
        column.push({ date: key, count: countsByDay[key] ?? 0 });
      }
    }
    columns.push(column);
  }
  return columns;
}

// 0 = none, 1–4 = darker shades
export function activityLevel(count) {
  if (count === 0) return 0;
  if (count <= 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

/**
 * Current streak: consecutive active days ending today (or yesterday, so a streak
 * isn't "lost" before you've had the chance to practise today).
 * Longest streak: the longest run of consecutive active days ever.
 */
export function calculateStreaks(countsByDay = {}, today = new Date()) {
  const activeDays = Object.keys(countsByDay)
    .filter((day) => countsByDay[day] > 0)
    .sort();

  let longest = 0;
  let run = 0;
  let previous = null;
  for (const day of activeDays) {
    const time = new Date(`${day}T00:00:00`).getTime();
    run = previous !== null && Math.round((time - previous) / DAY_MS) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = time;
  }

  const active = new Set(activeDays);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!active.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let current = 0;
  while (active.has(dateKey(cursor))) {
    current++;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { current, longest, activeDays: activeDays.length };
}
