import { describe, it, expect } from 'vitest';
import {
  isValidEmail,
  validateLogin,
  validateRegister,
  validateHandle,
  validateName,
  validatePasswordChange,
  validateGoals,
  hasErrors
} from '../validation';

describe('isValidEmail', () => {
  it.each(['a@b.co', 'first.last@uni.ac.in'])('accepts %s', (email) => expect(isValidEmail(email)).toBe(true));
  it.each(['', 'plain', 'no@tld', 'a@b.c', 'sp ace@x.com'])('rejects "%s"', (email) =>
    expect(isValidEmail(email)).toBe(false)
  );
});

describe('validateLogin', () => {
  it('requires both fields', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter your email.',
      password: 'Enter your password.'
    });
  });

  it('rejects a malformed email', () => {
    expect(validateLogin({ email: 'nope', password: 'x' }).email).toMatch(/valid email/);
  });
});

describe('validateRegister', () => {
  const valid = { name: 'Asha', email: 'asha@test.dev', password: 'secret123', confirm: 'secret123' };

  it('accepts a valid form', () => expect(validateRegister(valid)).toEqual({}));

  it('checks name, password strength and confirmation', () => {
    const errors = validateRegister({ ...valid, name: 'A', password: 'short', confirm: 'other' });
    expect(Object.keys(errors).sort()).toEqual(['confirm', 'name', 'password']);
  });

  it('requires a letter and a number in the password', () => {
    expect(validateRegister({ ...valid, password: 'onlyletters', confirm: 'onlyletters' }).password).toMatch(
      /letter and one number/
    );
  });
});

describe('validateHandle', () => {
  it('accepts typical usernames', () => {
    ['tourist', 'gennady.korotkevich', 'lee_215', 'some-user'].forEach((h) => expect(validateHandle(h)).toBe(''));
  });

  it('rejects empty, spaced or too-short usernames', () => {
    expect(validateHandle('   ')).toMatch(/Enter/);
    expect(validateHandle('two words')).toMatch(/letters/);
    expect(validateHandle('a')).toMatch(/letters/);
  });
});

describe('validateName', () => {
  it('enforces length limits', () => {
    expect(validateName('A')).not.toBe('');
    expect(validateName('x'.repeat(51))).not.toBe('');
    expect(validateName('Asha')).toBe('');
  });
});

describe('validatePasswordChange', () => {
  it('accepts a valid change', () => {
    expect(validatePasswordChange({ current: 'old12345', next: 'new12345', confirm: 'new12345' })).toEqual({});
  });

  it('rejects reuse and mismatches', () => {
    expect(validatePasswordChange({ current: 'same1234', next: 'same1234', confirm: 'same1234' }).next).toMatch(
      /different/
    );
    expect(validatePasswordChange({ current: 'old12345', next: 'new12345', confirm: 'nope' }).confirm).toMatch(
      /do not match/
    );
  });
});

describe('validateGoals', () => {
  const today = new Date('2026-12-10T12:00:00Z');

  it('accepts whole numbers and a future deadline', () => {
    expect(validateGoals({ targetSolved: '500', weeklyTarget: '20', deadline: '2027-03-01' }, today)).toEqual({});
  });

  it('rejects fractions, zero and past deadlines', () => {
    const errors = validateGoals({ targetSolved: '12.5', weeklyTarget: '0', deadline: '2026-01-01' }, today);
    expect(Object.keys(errors).sort()).toEqual(['deadline', 'targetSolved', 'weeklyTarget']);
  });
});

it('hasErrors reports whether an errors object is empty', () => {
  expect(hasErrors({})).toBe(false);
  expect(hasErrors({ a: 'x' })).toBe(true);
});
