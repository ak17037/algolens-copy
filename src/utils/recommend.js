// Problem recommender: pure functions, so they are easy to test and explain.

// Suggested practice range: a bit below to a bit above the user's rating, in steps of 100
export function getTargetRange(rating) {
  const base = Math.round((rating ?? 1200) / 100) * 100;
  return { min: Math.min(3400, Math.max(800, base - 100)), max: Math.min(3500, base + 300) };
}

/**
 * Topics to focus on: popular problem-set topics where the user has solved the fewest problems.
 * tagCounts: { dp: 40, greedy: 120, ... } from the user's solved problems.
 */
export function getFocusTopics(tagCounts = {}, problems = [], limit = 3) {
  const popularity = {};
  for (const p of problems) for (const tag of p.tags) popularity[tag] = (popularity[tag] ?? 0) + 1;

  return Object.entries(popularity)
    .filter(([tag]) => tag !== '*special')
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15) // the 15 most common topics
    .map(([tag]) => ({ tag, solved: tagCounts[tag] ?? 0 }))
    .sort((a, b) => a.solved - b.solved)
    .slice(0, limit);
}

/**
 * Pick unsolved problems in the rating range (and topic, if chosen),
 * most-solved first so the suggestions are well-tested problems.
 */
export function recommendProblems(problems, { min, max, topic = 'any', solvedIds = [], limit = 12 }) {
  const solved = new Set(solvedIds);
  return problems
    .filter((p) => p.rating >= min && p.rating <= max)
    .filter((p) => topic === 'any' || p.tags.includes(topic))
    .filter((p) => !solved.has(p.id))
    .sort((a, b) => b.solvedCount - a.solvedCount)
    .slice(0, limit);
}
