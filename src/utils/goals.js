// Goal progress maths, kept separate so it is easy to unit-test

export function calculateGoalProgress({ solved, targetSolved, weeklyTarget, deadline }, today = new Date()) {
  const remaining = Math.max(targetSolved - solved, 0);
  const percent = targetSolved > 0 ? Math.min(Math.round((solved / targetSolved) * 100), 100) : 0;
  const weeksAtCurrentPace = weeklyTarget > 0 ? Math.ceil(remaining / weeklyTarget) : null;

  let weeksLeft = null;
  let neededPerWeek = null;
  if (deadline) {
    const msLeft = new Date(`${deadline}T23:59:59`).getTime() - today.getTime();
    weeksLeft = Math.max(Math.ceil(msLeft / (7 * 24 * 60 * 60 * 1000)), 0);
    neededPerWeek = weeksLeft > 0 ? Math.ceil(remaining / weeksLeft) : remaining;
  }

  return {
    remaining,
    percent,
    weeksAtCurrentPace,
    weeksLeft,
    neededPerWeek,
    onTrack: neededPerWeek === null ? null : neededPerWeek <= weeklyTarget
  };
}
