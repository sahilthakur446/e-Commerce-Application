import { extractApiErrorMessage } from './api-error';

describe('extractApiErrorMessage', () => {
  it('prefers ProblemDetails detail field', () => {
    const err = { error: { status: 400, title: 'Bad Request', detail: 'Invalid order status.' } };
    expect(extractApiErrorMessage(err, 'Fallback')).toBe('Invalid order status.');
  });

  it('falls back to legacy message field', () => {
    const err = { error: { message: 'Invalid email or password.' } };
    expect(extractApiErrorMessage(err, 'Fallback')).toBe('Invalid email or password.');
  });

  it('extracts first ASP.NET Core validation error', () => {
    const err = { error: { title: 'One or more validation errors occurred.', errors: { Password: ['Too short'] } } };
    expect(extractApiErrorMessage(err, 'Fallback')).toBe('Too short');
  });

  it('returns plain string error payload', () => {
    expect(extractApiErrorMessage({ error: 'Plain error' }, 'Fallback')).toBe('Plain error');
  });

  it('returns fallback when error payload is missing', () => {
    expect(extractApiErrorMessage({}, 'Fallback')).toBe('Fallback');
  });
});
