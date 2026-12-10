import { describe, expect, it } from 'vitest';
import * as v from '../validation';
import {
  buildCalendar,
  calculateGoalProgress,
  calculateStreaks,
  filterContests,
  getFocusTopics,
  getTargetRange,
  recommendProblems
} from '../stats';
import { formatCountdown, formatNumber, getInitials } from '../format';

describe('validation', () => {
  it('checks login and sign-up forms', () => {
    expect(v.validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter your email.',
      password: 'Enter your password.'
    });
    expect(v.validateLogin({ email: 'bad', password: 'x' }).email).toMatch(/valid email/);
    const errors = v.validateRegister({ name: 'A', email: 'a@b.co', password: 'short', confirm: 'nope' });
    expect(Object.keys(errors)).toEqual(['name', 'password', 'confirm']);
    expect(v.validateRegister({ name: 'Asha', email: 'a@b.co', password: 'secret123', confirm: 'secret123' })).toEqual(
      {}
    );
  });

  it('checks usernames, goals, rating ranges and compare', () => {
    expect(v.validateHandle('')).toBe('Enter a username.');
    expect(v.validateHandle('bad handle!')).toMatch(/letters/);
    expect(v.validateGoals({ targetSolved: '0', weeklyTarget: '5', deadline: '2020-01-01' })).toHaveProperty(
      'deadline'
    );
    expect(v.validateRatingRange({ min: '1500', max: '1200' }).max).toMatch(/at least the lowest/);
    expect(v.validateCompare({ you: 'Tourist', friend: 'tourist' }).friend).toMatch(/different/);
  });

  it('checks practice log entries', () => {
    const entry = { title: 'Two Sum', url: 'ftp://x', date: '2030-01-01', notes: '' };
    expect(Object.keys(v.validateLogEntry(entry, '2026-12-11'))).toEqual(['url', 'date']);
  });
});

describe('stats', () => {
  it('calculates goal progress and pace', () => {
    const progress = calculateGoalProgress(
      { solved: 100, targetSolved: 200, weeklyTarget: 10, deadline: '2027-01-08' },
      new Date('2026-12-11T12:00')
    );
    expect(progress).toMatchObject({
      remaining: 100,
      percent: 50,
      weeksAtCurrentPace: 10,
      weeksLeft: 5,
      neededPerWeek: 20,
      onTrack: false
    });
  });

  it('recommends unsolved problems in range, most solved first', () => {
    const problems = [
      { id: '1A', rating: 1200, tags: ['dp'], solvedCount: 5 },
      { id: '2A', rating: 1300, tags: ['dp'], solvedCount: 50 },
      { id: '3A', rating: 2000, tags: ['dp'], solvedCount: 99 }
    ];
    expect(getTargetRange(1234)).toEqual({ min: 1100, max: 1500 });
    expect(recommendProblems(problems, { min: 1100, max: 1500, solvedIds: ['1A'] }).map((p) => p.id)).toEqual(['2A']);
    expect(getFocusTopics({ dp: 3 }, problems)).toEqual([{ tag: 'dp', solved: 3 }]);
  });

  it('builds the heatmap calendar and streaks', () => {
    const today = new Date(2026, 11, 11);
    const counts = { '2026-12-11': 2, '2026-12-10': 1, '2026-12-01': 1, '2026-12-02': 1, '2026-12-03': 4 };
    const weeks = buildCalendar(counts, today, 4);
    expect(weeks).toHaveLength(4);
    expect(weeks.flat().filter(Boolean).at(-1)).toEqual({ date: '2026-12-11', count: 2 });
    expect(calculateStreaks(counts, today)).toEqual({ current: 2, longest: 3, activeDays: 5 });
  });

  it('filters contests and formats values', () => {
    const contests = [{ name: 'Codeforces Round (Div. 2)' }, { name: 'Educational Round' }];
    expect(filterContests(contests, 'div2')).toHaveLength(1);
    expect(formatCountdown(26 * 3600 * 1000)).toBe('1d 2h');
    expect(formatNumber(null)).toBe('—');
    expect(getInitials('Asha Rao')).toBe('AR');
  });
});
