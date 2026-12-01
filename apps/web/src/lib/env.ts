export function getApiOrigin(): string {
  const raw =
    process.env.API_ORIGIN?.trim() ||
    (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:4000');

  if (!raw) {
    throw new Error('API_ORIGIN environment variable is required in production');
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error(`API_ORIGIN must be a valid URL; got "${raw}"`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`API_ORIGIN must use http or https protocol; got "${raw}"`);
  }

  return parsed.origin;
}
