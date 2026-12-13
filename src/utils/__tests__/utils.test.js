import { describe, expect, test } from 'vitest';
import {
  passwordStrength,
  validateCompare,
  validateGoals,
  validateHandle,
  validateLogEntry,
  validateLogin,
  validatePassword,
  validateRatingRange,
  validateRegister
} from '../validation';
import {
  buildCalendar,
  calculateGoalProgress,
  calculateStreaks,
  countSince,
  filterContests,
  filterLogEntries,
  getFocusTopics,
  getSummary,
  getTargetRange,
  recommendProblems
} from '../stats';
import { formatCountdown, formatNumber, getInitials, getRankClass } from '../format';

describe('validation', () => {
  test('login form shows errors when it is empty', () => {
    const errors = validateLogin({ email: '', password: '' });
    expect(errors.email).toBe('Enter your email.');
    expect(errors.password).toBe('Enter your password.');
  });

  test('login form shows an error for a wrong email', () => {
    const errors = validateLogin({ email: 'hello', password: 'abc' });
    expect(errors.email).toBe('Enter a valid email, like you@example.com.');
  });

  test('password needs 8 characters, a letter and a number', () => {
    expect(validatePassword('abc1')).toBe('Use at least 8 characters.');
    expect(validatePassword('abcdefgh')).toBe('Include at least one letter and one number.');
    expect(validatePassword('secret123')).toBe('');
  });

  test('password strength goes from 0 to 4', () => {
    expect(passwordStrength('abc')).toBe(0);
    expect(passwordStrength('secret123')).toBe(2);
    expect(passwordStrength('secret123!long')).toBe(4);
  });

  test('sign up form has no errors when everything is correct', () => {
    const form = { name: 'Asha', email: 'asha@test.com', password: 'secret123', confirm: 'secret123' };
    expect(validateRegister(form)).toEqual({});
  });

  test('sign up form checks the name and that both passwords are the same', () => {
    const form = { name: 'A', email: 'asha@test.com', password: 'secret123', confirm: 'other123' };
    const errors = validateRegister(form);
    expect(errors.name).toBe('Enter your name (at least 2 characters).');
    expect(errors.confirm).toBe('Passwords do not match.');
  });

  test('username cannot be empty or have spaces', () => {
    expect(validateHandle('')).toBe('Enter a username.');
    expect(validateHandle('my name')).toBe('Use 2–40 letters, numbers, dots, dashes or underscores.');
    expect(validateHandle('tourist')).toBe('');
  });

  test('goal cannot be 0 and the deadline cannot be in the past', () => {
    const errors = validateGoals({ targetSolved: '0', weeklyTarget: '5', deadline: '2020-01-01' });
    expect(errors.targetSolved).toBe('Enter a whole number between 1 and 20,000.');
    expect(errors.deadline).toBe('Pick a date in the future.');
  });

  test('lowest rating cannot be more than the highest rating', () => {
    const errors = validateRatingRange({ min: '1500', max: '1200' });
    expect(errors.max).toBe('The highest rating must be at least the lowest.');
  });

  test('you cannot compare a user with the same user', () => {
    const errors = validateCompare({ you: 'Tourist', friend: 'tourist' });
    expect(errors.friend).toBe('Enter a different username to compare with.');
  });

  test('practice log checks the link and the date', () => {
    const entry = { title: 'Two Sum', url: 'hello', date: '2030-01-01', notes: '' };
    const errors = validateLogEntry(entry, '2026-12-11');
    expect(errors.url).toBe('Enter a full link starting with http:// or https://.');
    expect(errors.date).toBe("The date can't be in the future.");
  });
});

describe('summary', () => {
  test('adds up the numbers of all platforms', () => {
    const accounts = {
      codeforces: { data: { rating: 1500, solved: 100, contests: 10 } },
      leetcode: { data: { rating: 1800, solved: 50, contests: 2 } },
      github: { data: null }
    };
    const summary = getSummary(accounts);
    expect(summary.connectedCount).toBe(2);
    expect(summary.totalSolved).toBe(150);
    expect(summary.totalContests).toBe(12);
    expect(summary.bestRating).toEqual({ platformId: 'leetcode', rating: 1800 });
  });
});

describe('practice log list', () => {
  const twoSum = { title: 'Two Sum', notes: '', platform: 'LeetCode', difficulty: 'Easy', date: '2026-12-01' };
  const tree = { title: 'Tree', notes: 'try again', platform: 'Codeforces', difficulty: 'Hard', date: '2026-12-05' };
  const entries = [twoSum, tree];

  test('shows the newest problem first', () => {
    expect(filterLogEntries(entries, { sort: 'newest' })).toEqual([tree, twoSum]);
  });

  test('can show the oldest problem first', () => {
    expect(filterLogEntries(entries, { sort: 'oldest' })).toEqual([twoSum, tree]);
  });

  test('searches in the name and the notes', () => {
    expect(filterLogEntries(entries, { search: 'two' })).toEqual([twoSum]);
    expect(filterLogEntries(entries, { search: 'TRY' })).toEqual([tree]);
  });

  test('shows only one platform', () => {
    expect(filterLogEntries(entries, { platform: 'LeetCode' })).toEqual([twoSum]);
  });
});

describe('goals', () => {
  test('finds how much of the goal is done', () => {
    const result = calculateGoalProgress({ solved: 100, targetSolved: 200, weeklyTarget: 10, deadline: '' });
    expect(result.remaining).toBe(100);
    expect(result.percent).toBe(50);
    expect(result.weeksAtCurrentPace).toBe(10);
  });

  test('tells if we are too slow for the deadline', () => {
    const goal = { solved: 100, targetSolved: 200, weeklyTarget: 10, deadline: '2027-01-08' };
    const today = new Date('2026-12-11T12:00');
    const result = calculateGoalProgress(goal, today);
    expect(result.weeksLeft).toBe(5);
    expect(result.neededPerWeek).toBe(20);
    expect(result.onTrack).toBe(false);
  });
});

describe('problem recommender', () => {
  const easy = { id: '1A', rating: 1200, tags: ['dp'], solvedCount: 5 };
  const medium = { id: '2A', rating: 1300, tags: ['dp'], solvedCount: 50 };
  const hard = { id: '3A', rating: 2000, tags: ['dp'], solvedCount: 99 };
  const problems = [easy, medium, hard];

  test('finds the rating range for practice', () => {
    expect(getTargetRange(1234)).toEqual({ min: 1100, max: 1500 });
  });

  test('gives problems in the range, most solved first', () => {
    const result = recommendProblems(problems, { min: 1100, max: 1500 });
    expect(result).toEqual([medium, easy]);
  });

  test('does not give problems that are already solved', () => {
    const result = recommendProblems(problems, { min: 1100, max: 1500, solvedIds: ['1A'] });
    expect(result).toEqual([medium]);
  });

  test('shows how many problems are solved in a topic', () => {
    expect(getFocusTopics({ dp: 3 }, problems)).toEqual([{ tag: 'dp', solved: 3 }]);
  });
});

describe('streaks and calendar', () => {
  const today = new Date(2026, 11, 11); // 11 December 2026 (months start from 0)

  test('counts the current and longest streak', () => {
    const counts = {
      '2026-12-01': 1,
      '2026-12-02': 1,
      '2026-12-03': 4,
      '2026-12-10': 1,
      '2026-12-11': 2
    };
    const result = calculateStreaks(counts, today);
    expect(result.current).toBe(2);
    expect(result.longest).toBe(3);
    expect(result.activeDays).toBe(5);
  });

  test('counts the problems of the last 7 days', () => {
    const counts = { '2026-11-01': 5, '2026-12-10': 2, '2026-12-11': 1 };
    expect(countSince(counts, 7, today)).toBe(3);
  });

  test('makes a calendar with 4 weeks of 7 days', () => {
    const weeks = buildCalendar({ '2026-12-11': 2 }, today, 4);
    expect(weeks.length).toBe(4);
    expect(weeks[0].length).toBe(7);
    // 11 December 2026 is a Friday, so it is at index 5 of the last week
    expect(weeks[3][5]).toEqual({ date: '2026-12-11', count: 2 });
    // Saturday has not come yet
    expect(weeks[3][6]).toBe(null);
  });
});

describe('contests and formatting', () => {
  test('shows only Div. 2 contests', () => {
    const contests = [{ name: 'Round 1 (Div. 2)' }, { name: 'Educational Round' }];
    expect(filterContests(contests, 'div2')).toEqual([{ name: 'Round 1 (Div. 2)' }]);
  });

  test('formats the countdown', () => {
    const oneHour = 60 * 60 * 1000;
    expect(formatCountdown(0)).toBe('Starting now');
    expect(formatCountdown(2 * oneHour)).toBe('2h 0m');
    expect(formatCountdown(26 * oneHour)).toBe('1d 2h');
  });

  test('gives a colour to a Codeforces rating', () => {
    expect(getRankClass('codeforces', { rating: 3408 })).toBe('rank-red');
    expect(getRankClass('codeforces', { rating: 1250 })).toBe('rank-green');
  });

  test('formats numbers and names', () => {
    expect(formatNumber(1500)).toBe('1,500');
    expect(formatNumber(null)).toBe('—');
    expect(getInitials('Asha Rao')).toBe('AR');
  });
});
