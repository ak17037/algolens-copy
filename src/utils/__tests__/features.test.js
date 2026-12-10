import { describe, it, expect } from 'vitest';
import { filterContests, formatCountdown, formatDuration } from '../contests';
import { getFocusTopics, getTargetRange, recommendProblems } from '../recommend';
import { activityLevel, buildCalendar, calculateStreaks } from '../activity';
import { validateCompare, validateLogEntry, validateRatingRange } from '../validation';

describe('contests', () => {
  const contests = [
    { name: 'Codeforces Round 1 (Div. 1)' },
    { name: 'Codeforces Round 2 (Div. 2)' },
    { name: 'Educational Codeforces Round 3 (Rated for Div. 2)' }
  ];

  it('filters by contest type', () => {
    expect(filterContests(contests, 'all')).toHaveLength(3);
    expect(filterContests(contests, 'div1')).toHaveLength(1);
    expect(filterContests(contests, 'div2')).toHaveLength(2);
    expect(filterContests(contests, 'educational')).toHaveLength(1);
  });

  it('formats countdowns and durations', () => {
    expect(formatCountdown(0)).toBe('Starting now');
    expect(formatCountdown(12 * 60000)).toBe('12m');
    expect(formatCountdown((3 * 60 + 20) * 60000)).toBe('3h 20m');
    expect(formatCountdown((2 * 1440 + 4 * 60) * 60000)).toBe('2d 4h');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(135)).toBe('2h 15m');
  });
});

describe('recommender', () => {
  const problems = [
    { id: '1A', rating: 1200, tags: ['math'], solvedCount: 500 },
    { id: '2B', rating: 1300, tags: ['dp'], solvedCount: 900 },
    { id: '3C', rating: 1400, tags: ['dp', 'greedy'], solvedCount: 100 },
    { id: '4D', rating: 2000, tags: ['graphs'], solvedCount: 50 }
  ];

  it('builds a range around the rating, within Codeforces limits', () => {
    expect(getTargetRange(1450)).toEqual({ min: 1400, max: 1800 });
    expect(getTargetRange(null)).toEqual({ min: 1100, max: 1500 });
    expect(getTargetRange(3600)).toEqual({ min: 3400, max: 3500 });
  });

  it('skips solved problems and sorts by popularity', () => {
    const result = recommendProblems(problems, { min: 1200, max: 1500, solvedIds: ['2B'] });
    expect(result.map((p) => p.id)).toEqual(['1A', '3C']);
  });

  it('filters by topic', () => {
    expect(recommendProblems(problems, { min: 800, max: 3500, topic: 'dp' }).map((p) => p.id)).toEqual(['2B', '3C']);
  });

  it('finds the least-practised common topics', () => {
    const focus = getFocusTopics({ dp: 10, math: 3 }, problems, 2);
    expect(focus.map((t) => t.tag)).toEqual(['greedy', 'graphs']);
  });
});

describe('activity', () => {
  const today = new Date(2026, 11, 10); // 10 Dec 2026, a Thursday

  it('counts current and longest streaks', () => {
    const days = {
      '2026-12-08': 2,
      '2026-12-09': 1,
      '2026-12-10': 3,
      '2026-11-01': 1,
      '2026-11-02': 1,
      '2026-11-03': 1,
      '2026-11-04': 1
    };
    expect(calculateStreaks(days, today)).toEqual({ current: 3, longest: 4, activeDays: 7 });
  });

  it('keeps a streak alive until the end of today', () => {
    expect(calculateStreaks({ '2026-12-09': 1 }, today).current).toBe(1);
    expect(calculateStreaks({ '2026-12-07': 1 }, today).current).toBe(0);
  });

  it('builds week columns ending this week', () => {
    const columns = buildCalendar({ '2026-12-10': 4 }, today, 4);
    expect(columns).toHaveLength(4);
    const last = columns[3];
    expect(last[4]).toEqual({ date: '2026-12-10', count: 4 }); // Thursday
    expect(last[5]).toBeNull(); // Friday is in the future
  });

  it('maps counts to shade levels', () => {
    expect([0, 1, 2, 5, 9].map(activityLevel)).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('new form validation', () => {
  it('checks rating ranges', () => {
    expect(validateRatingRange({ min: '1200', max: '1500' })).toEqual({});
    expect(validateRatingRange({ min: '500', max: '1500' }).min).toBeDefined();
    expect(validateRatingRange({ min: '1600', max: '1500' }).max).toMatch(/at least/);
  });

  it('needs two different handles to compare', () => {
    expect(validateCompare({ you: 'tourist', friend: 'jiangly' })).toEqual({});
    expect(validateCompare({ you: 'tourist', friend: 'Tourist' }).friend).toMatch(/different/);
    expect(validateCompare({ you: '', friend: 'x y' })).toHaveProperty('you');
  });

  it('checks practice log entries', () => {
    const today = '2026-12-10';
    expect(validateLogEntry({ title: 'Two Sum', url: '', date: today, notes: '' }, today)).toEqual({});
    const errors = validateLogEntry(
      { title: 'A', url: 'leetcode.com', date: '2027-01-01', notes: 'x'.repeat(501) },
      today
    );
    expect(Object.keys(errors).sort()).toEqual(['date', 'notes', 'title', 'url']);
  });
});
