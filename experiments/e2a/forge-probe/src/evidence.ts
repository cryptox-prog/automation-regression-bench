import { createHash } from 'node:crypto';

const omittedKeys = new Set([
  '_links', 'self', 'avatarUrls', 'emailAddress', 'email', 'displayName',
  'username', 'accountId', 'timeZone', 'locale',
]);

// Preserve actor equality across pages without displaying the account ID.
export function projectEvidence(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(projectEvidence);
  if (value === null || typeof value !== 'object') return value;

  const entries = Object.entries(value).flatMap(([key, entry]) => {
    if (key === 'accountId' && typeof entry === 'string') {
      const digest = createHash('sha256').update(entry).digest('hex');
      return [[key, `actor-${digest.slice(0, 24)}`]];
    }
    if (omittedKeys.has(key) || ('accountId' in value && (key === 'name' || key === 'key'))) {
      return [];
    }
    return [[key, projectEvidence(entry)]];
  });
  return Object.fromEntries(entries);
}
