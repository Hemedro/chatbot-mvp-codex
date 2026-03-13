const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

interface AttemptState {
  failures: number;
  lockedUntil: number | null;
}

const attempts = new Map<string, AttemptState>();

function buildKey(email: string, ip: string | null) {
  return `${email.toLowerCase()}::${ip ?? "unknown"}`;
}

function getState(key: string, now: number) {
  const current = attempts.get(key);
  if (!current) {
    return { failures: 0, lockedUntil: null } satisfies AttemptState;
  }

  if (current.lockedUntil && current.lockedUntil <= now) {
    attempts.delete(key);
    return { failures: 0, lockedUntil: null } satisfies AttemptState;
  }

  return current;
}

export function getCustomerLoginThrottle(email: string, ip: string | null, now = Date.now()) {
  const state = getState(buildKey(email, ip), now);
  return {
    locked: Boolean(state.lockedUntil && state.lockedUntil > now),
    retryAfterSeconds: state.lockedUntil ? Math.max(1, Math.ceil((state.lockedUntil - now) / 1000)) : 0,
  };
}

export function recordCustomerLoginFailure(email: string, ip: string | null, now = Date.now()) {
  const key = buildKey(email, ip);
  const current = getState(key, now);
  const failures = current.failures + 1;
  const lockedUntil = failures >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : null;
  attempts.set(key, {
    failures,
    lockedUntil,
  });
}

export function clearCustomerLoginFailures(email: string, ip: string | null) {
  attempts.delete(buildKey(email, ip));
}

export function resetCustomerLoginThrottle() {
  attempts.clear();
}
