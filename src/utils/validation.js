// Pure form validators. Each returns an object of { field: 'message' };
// an empty object means the form is valid.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HANDLE_PATTERN = /^[A-Za-z0-9_.-]{2,40}$/;

export function isValidEmail(value) {
  return EMAIL_PATTERN.test(String(value ?? '').trim());
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email, like you@example.com.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export function validatePassword(password) {
  if (!password) return 'Enter a password.';
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number.';
  return '';
}

export function validateRegister({ name, email, password, confirm }) {
  const errors = validateLogin({ email, password: 'x' });
  if (name.trim().length < 2) errors.name = 'Enter your name (at least 2 characters).';
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  if (confirm !== password) errors.confirm = 'Passwords do not match.';
  return errors;
}

export function validateHandle(handle) {
  const value = String(handle ?? '').trim();
  if (!value) return 'Enter a username.';
  if (!HANDLE_PATTERN.test(value)) return 'Use 2–40 letters, numbers, dots, dashes or underscores.';
  return '';
}

export function validateName(name) {
  const value = String(name ?? '').trim();
  if (value.length < 2) return 'Enter at least 2 characters.';
  if (value.length > 50) return 'Use 50 characters or fewer.';
  return '';
}

export function validatePasswordChange({ current, next, confirm }) {
  const errors = {};
  if (!current) errors.current = 'Enter your current password.';
  const nextError = validatePassword(next);
  if (nextError) errors.next = nextError;
  else if (next === current) errors.next = 'Choose a password different from the current one.';
  if (confirm !== next) errors.confirm = 'Passwords do not match.';
  return errors;
}

export function validateGoals({ targetSolved, weeklyTarget, deadline }, today = new Date()) {
  const errors = {};
  const target = Number(targetSolved);
  const weekly = Number(weeklyTarget);

  if (!Number.isInteger(target) || target < 1 || target > 20000) {
    errors.targetSolved = 'Enter a whole number between 1 and 20,000.';
  }
  if (!Number.isInteger(weekly) || weekly < 1 || weekly > 500) {
    errors.weeklyTarget = 'Enter a whole number between 1 and 500.';
  }
  if (deadline) {
    const todayStr = today.toISOString().slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) errors.deadline = 'Pick a valid date.';
    else if (deadline <= todayStr) errors.deadline = 'Pick a date in the future.';
  }
  return errors;
}

// Problem recommender: rating range (Codeforces problems go from 800 to 3500)
export function validateRatingRange({ min, max }) {
  const errors = {};
  const low = Number(min);
  const high = Number(max);
  if (!Number.isInteger(low) || low < 800 || low > 3500) errors.min = 'Enter a rating from 800 to 3500.';
  if (!Number.isInteger(high) || high < 800 || high > 3500) errors.max = 'Enter a rating from 800 to 3500.';
  if (!errors.min && !errors.max && low > high) errors.max = 'The highest rating must be at least the lowest.';
  return errors;
}

// Compare page: two different Codeforces handles
export function validateCompare({ you, friend }) {
  const errors = {};
  const youError = validateHandle(you);
  const friendError = validateHandle(friend);
  if (youError) errors.you = youError;
  if (friendError) errors.friend = friendError;
  if (!youError && !friendError && you.trim().toLowerCase() === friend.trim().toLowerCase()) {
    errors.friend = 'Enter a different username to compare with.';
  }
  return errors;
}

// Practice log entry. `today` is a YYYY-MM-DD string (passed in so tests are stable).
export function validateLogEntry({ title, url, date, notes }, today) {
  const errors = {};
  const name = String(title ?? '').trim();
  if (name.length < 2) errors.title = 'Enter the problem name.';
  else if (name.length > 120) errors.title = 'Keep the name under 120 characters.';

  if (url && !/^https?:\/\/\S+$/i.test(url.trim())) errors.url = 'Enter a full link starting with http:// or https://.';

  if (!date) errors.date = 'Pick the date you solved it.';
  else if (date > today) errors.date = "The date can't be in the future.";

  if ((notes ?? '').length > 500) errors.notes = 'Keep notes under 500 characters.';
  return errors;
}
