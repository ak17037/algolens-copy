// Form validators. Each returns { field: 'message' }; an empty object means the form is valid.
export const hasErrors = (errors) => Object.keys(errors).length > 0;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
    errors.email = 'Enter a valid email, like you@example.com.';
  if (!password) errors.password = 'Enter your password.';
  return errors;
}

export function validatePassword(password) {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Include at least one letter and one number.';
  return '';
}

// 0 to 4 points, shown as a strength bar in Settings
export function passwordStrength(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Za-z]/.test(password) && /\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export function validateRegister({ name, email, password, confirm }) {
  const errors = validateLogin({ email, password: 'x' });
  if (name.trim().length < 2) errors.name = 'Enter your name (at least 2 characters).';
  if (validatePassword(password)) errors.password = validatePassword(password);
  if (confirm !== password) errors.confirm = 'Passwords do not match.';
  return errors;
}

export function validateHandle(handle) {
  if (!handle.trim()) return 'Enter a username.';
  if (!/^[A-Za-z0-9_.-]{2,40}$/.test(handle.trim())) return 'Use 2–40 letters, numbers, dots, dashes or underscores.';
  return '';
}

export function validateProfile({ name }) {
  const length = name.trim().length;
  if (length < 2) return { name: 'Enter at least 2 characters.' };
  return length > 50 ? { name: 'Use 50 characters or fewer.' } : {};
}

export function validatePasswordChange({ current, next, confirm }) {
  const errors = {};
  if (!current) errors.current = 'Enter your current password.';
  if (validatePassword(next)) errors.next = validatePassword(next);
  else if (next === current) errors.next = 'Choose a password different from the current one.';
  if (confirm !== next) errors.confirm = 'Passwords do not match.';
  return errors;
}

const isWholeNumber = (value, min, max) => Number.isInteger(Number(value)) && value >= min && value <= max;

export function validateGoals({ targetSolved, weeklyTarget, deadline }, today = new Date()) {
  const errors = {};
  if (!isWholeNumber(Number(targetSolved), 1, 20000))
    errors.targetSolved = 'Enter a whole number between 1 and 20,000.';
  if (!isWholeNumber(Number(weeklyTarget), 1, 500)) errors.weeklyTarget = 'Enter a whole number between 1 and 500.';
  if (deadline && deadline <= today.toISOString().slice(0, 10)) errors.deadline = 'Pick a date in the future.';
  return errors;
}

// Recommender: Codeforces problems are rated 800 to 3500
export function validateRatingRange({ min, max }) {
  const errors = {};
  if (!isWholeNumber(Number(min), 800, 3500)) errors.min = 'Enter a rating from 800 to 3500.';
  if (!isWholeNumber(Number(max), 800, 3500)) errors.max = 'Enter a rating from 800 to 3500.';
  if (!errors.min && !errors.max && Number(min) > Number(max))
    errors.max = 'The highest rating must be at least the lowest.';
  return errors;
}

export function validateCompare({ you, friend }) {
  const errors = {};
  if (validateHandle(you)) errors.you = validateHandle(you);
  if (validateHandle(friend)) errors.friend = validateHandle(friend);
  else if (you.trim().toLowerCase() === friend.trim().toLowerCase())
    errors.friend = 'Enter a different username to compare with.';
  return errors;
}

// `today` is a YYYY-MM-DD string, passed in so tests are stable
export function validateLogEntry({ title, url, date, notes }, today) {
  const errors = {};
  if (title.trim().length < 2) errors.title = 'Enter the problem name.';
  if (url && !/^https?:\/\/\S+$/i.test(url.trim())) errors.url = 'Enter a full link starting with http:// or https://.';
  if (!date) errors.date = 'Pick the date you solved it.';
  else if (date > today) errors.date = "The date can't be in the future.";
  if (notes.length > 500) errors.notes = 'Keep notes under 500 characters.';
  return errors;
}
