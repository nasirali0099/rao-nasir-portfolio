import { limits } from './contact-fields.js';

export function createDevContactRateLimiter(now = Date.now) {
  const counts = new Map();
  let submissions = 0;
  let expiresAt = 0;

  return email => {
    const time = now();
    if (time >= expiresAt) {
      counts.clear();
      submissions = 0;
      expiresAt = time + limits.windowSeconds * 1000;
    }

    const address = email.toLowerCase();
    const count = counts.get(address) || 0;
    // The dev server binds to a single loopback address.
    if (submissions >= limits.ip || count >= limits.email) return Math.ceil((expiresAt - time) / 1000);

    counts.set(address, count + 1);
    submissions++;
    return 0;
  };
}
