import { describe, expect, it } from 'vitest';
import { validateHandle, validateLogin, validateRegister, passwordStrength } from '../validation';
import { formatCountdown, formatNumber, getInitials, getRankClass } from '../format';
import { calculateGoalProgress, calculateStreaks, countSince, filterLogEntries, getSummary } from '../stats';

describe('validation', () => {
  it('checks the login form', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter your email.',
      password: 'Enter your password.'
    });
    expect(validateLogin({ email: 'a@b.com', password: 'x' })).toEqual({});
  });

  it('checks the sign-up form', () => {
    const errors = validateRegister({ name: 'A', email: 'bad', password: 'short', confirm: 'other' });
    expect(Object.keys(errors).sort()).toEqual(['confirm', 'email', 'name', 'password']);
  });

  it('checks usernames and password strength', () => {
    expect(validateHandle('')).toBe('Enter a username.');
    expect(validateHandle('tourist')).toBe('');
    expect(passwordStrength('abc')).toBe(0);
    expect(passwordStrength('secret123!long')).toBe(4);
  });
});

describe('format', () => {
  it('formats numbers, initials and countdowns', () => {
    expect(formatNumber(4681)).toBe('4,681');
    expect(formatNumber(null)).toBe('—');
    expect(getInitials('Asha Rao')).toBe('AR');
    expect(formatCountdown(26 * 3600 * 1000)).toBe('1d 2h');
  });

  it('colours Codeforces ratings like the site', () => {
    expect(getRankClass('codeforces', { rating: 3408 })).toBe('rank-red');
    expect(getRankClass('codeforces', { rating: 1250 })).toBe('rank-green');
  });
});

describe('stats', () => {
  it('adds up totals across platforms', () => {
    const accounts = {
      codeforces: { data: { rating: 1500, solved: 100, contests: 10 } },
      leetcode: { data: { rating: 1800, solved: 50, contests: 2 } },
      github: { data: null }
    };
    expect(getSummary(accounts)).toEqual({
      connectedCount: 2,
      totalSolved: 150,
      totalContests: 12,
      bestRating: { platformId: 'leetcode', rating: 1800 }
    });
  });

  it('works out goal progress', () => {
    const progress = calculateGoalProgress({ solved: 50, targetSolved: 100, weeklyTarget: 10, deadline: '' });
    expect(progress.percent).toBe(50);
    expect(progress.weeksAtCurrentPace).toBe(5);
  });

  it('counts streaks and recent activity', () => {
    const today = new Date(2026, 11, 11);
    const counts = { '2026-12-09': 1, '2026-12-10': 2, '2026-12-11': 1, '2026-11-01': 5 };
    expect(calculateStreaks(counts, today)).toEqual({ current: 3, longest: 3, activeDays: 4 });
    expect(countSince(counts, 7, today)).toBe(4);
  });

  it('searches and sorts the practice log', () => {
    const entries = [
      { title: 'Two Sum', notes: '', platform: 'LeetCode', difficulty: 'Easy', date: '2026-12-01' },
      { title: 'Watermelon', notes: 'parity', platform: 'Codeforces', difficulty: 'Hard', date: '2026-12-05' }
    ];
    expect(filterLogEntries(entries, { search: 'parity' }).map((e) => e.title)).toEqual(['Watermelon']);
    expect(filterLogEntries(entries, { sort: 'oldest' })[0].title).toBe('Two Sum');
  });
});
