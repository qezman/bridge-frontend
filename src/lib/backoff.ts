// Exponential backoff with a ceiling: 1s, 2s, 4s, 8s ... capped
export const backoffDelay = (attempt: number, { base = 1_000, max = 15_000 } = {}) =>
  Math.min(base * 2 ** attempt, max);
