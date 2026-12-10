import { describe, it, expect } from 'vitest';
import { calculateGoalProgress } from '../goals';

const today = new Date('2026-12-10T12:00:00');

describe('calculateGoalProgress', () => {
  it('computes percent, remaining and weeks at the current pace', () => {
    const result = calculateGoalProgress({ solved: 100, targetSolved: 400, weeklyTarget: 30, deadline: '' }, today);
    expect(result).toMatchObject({ percent: 25, remaining: 300, weeksAtCurrentPace: 10, onTrack: null });
  });

  it('caps progress at 100% once the target is reached', () => {
    const result = calculateGoalProgress({ solved: 900, targetSolved: 500, weeklyTarget: 10, deadline: '' }, today);
    expect(result.percent).toBe(100);
    expect(result.remaining).toBe(0);
  });

  it('works out the weekly pace needed for a deadline', () => {
    // 4 weeks away, 100 left → 25 a week
    const result = calculateGoalProgress(
      { solved: 0, targetSolved: 100, weeklyTarget: 20, deadline: '2027-01-07' },
      today
    );
    expect(result.weeksLeft).toBe(5);
    expect(result.neededPerWeek).toBe(20);
    expect(result.onTrack).toBe(true);
  });

  it('flags being off track when the weekly target is too low', () => {
    const result = calculateGoalProgress(
      { solved: 0, targetSolved: 100, weeklyTarget: 5, deadline: '2027-01-07' },
      today
    );
    expect(result.onTrack).toBe(false);
  });
});
