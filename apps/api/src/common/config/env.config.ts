export type NodeEnv = 'development' | 'test' | 'production';

export interface AppConfig {
  nodeEnv: NodeEnv;
  port: number;
  databaseUrl: string;
  directUrl: string;
  allowedOrigins: string[];
  appTimezone: string;
  csrfSecret: string;
  sessionCookieName: string;
  sessionTtlHours: number;
  trustProxy: boolean;
}

const VALID_NODE_ENVS: readonly NodeEnv[] = ['development', 'test', 'production'];
const LOCAL_DB_HOSTS = new Set(['localhost', '127.0.0.1', '::1', 'postgres']);
const TLS_SSL_MODES = new Set(['require', 'verify-ca', 'verify-full']);

function isValidTimeZone(timeZone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone });
    return true;
  } catch {
    return false;
  }
}

function validatePostgresUrl(
  rawUrl: string,
  label: string,
  nodeEnv: NodeEnv,
): string {
  if (
    !rawUrl ||
    (!rawUrl.startsWith('postgresql://') && !rawUrl.startsWith('postgres://'))
  ) {
    throw new Error(
      `${label} must be a valid PostgreSQL connection string (postgresql://...)`,
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`${label} is not a valid URL`);
  }

  const isLocalHost = LOCAL_DB_HOSTS.has(parsed.hostname.toLowerCase());
  const sslMode = parsed.searchParams.get('sslmode')?.toLowerCase() ?? '';
  if ((nodeEnv === 'production' || !isLocalHost) && !TLS_SSL_MODES.has(sslMode)) {
    throw new Error(
      `${label} must enable TLS (sslmode=require, verify-ca, or verify-full) for remote or production databases`,
    );
  }

  return rawUrl;
}

function parseOrigins(rawOrigins: string): string[] {
  const origins = rawOrigins
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error('APP_ORIGIN must specify at least one valid origin');
  }

  for (const origin of origins) {
    if (origin === '*') {
      throw new Error('APP_ORIGIN must not contain wildcard "*"');
    }
    let parsed: URL;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`APP_ORIGIN contains an invalid URL: ${origin}`);
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`APP_ORIGIN must use http or https protocol: ${origin}`);
    }
    if (parsed.origin !== origin) {
      throw new Error(
        `APP_ORIGIN entries must be bare origins without paths or trailing slashes: ${origin}`,
      );
    }
  }

  return origins;
}

export function validateEnv(env: Record<string, unknown>): AppConfig {
  const rawNodeEnv =
    typeof env.NODE_ENV === 'string' && env.NODE_ENV.trim() !== ''
      ? env.NODE_ENV.trim()
      : 'development';

  if (!VALID_NODE_ENVS.includes(rawNodeEnv as NodeEnv)) {
    throw new Error(
      `NODE_ENV must be one of ${VALID_NODE_ENVS.join(', ')}; got "${rawNodeEnv}"`,
    );
  }
  const nodeEnv = rawNodeEnv as NodeEnv;

  const rawPort =
    env.PORT !== undefined && env.PORT !== '' ? String(env.PORT) : '4000';
  const port = Number(rawPort);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be an integer between 1 and 65535; got "${rawPort}"`);
  }

  const databaseUrlRaw =
    typeof env.DATABASE_URL === 'string' ? env.DATABASE_URL.trim() : '';
  const databaseUrl = validatePostgresUrl(
    databaseUrlRaw,
    'DATABASE_URL',
    nodeEnv,
  );

  const unpooledRaw =
    typeof env.DATABASE_URL_UNPOOLED === 'string' &&
    env.DATABASE_URL_UNPOOLED.trim() !== ''
      ? env.DATABASE_URL_UNPOOLED.trim()
      : typeof env.DIRECT_URL === 'string' && env.DIRECT_URL.trim() !== ''
        ? env.DIRECT_URL.trim()
        : databaseUrl;
  const directUrl = validatePostgresUrl(
    unpooledRaw,
    'DATABASE_URL_UNPOOLED',
    nodeEnv,
  );

  const rawOrigin =
    typeof env.APP_ORIGIN === 'string' && env.APP_ORIGIN.trim() !== ''
      ? env.APP_ORIGIN.trim()
      : nodeEnv === 'production'
        ? ''
        : 'http://localhost:3000';
  if (!rawOrigin) {
    throw new Error('APP_ORIGIN is required in production');
  }
  const allowedOrigins = parseOrigins(rawOrigin);

  const appTimezone =
    typeof env.APP_TIMEZONE === 'string' && env.APP_TIMEZONE.trim() !== ''
      ? env.APP_TIMEZONE.trim()
      : 'Asia/Colombo';
  if (!isValidTimeZone(appTimezone)) {
    throw new Error(`APP_TIMEZONE is not a valid IANA timezone: "${appTimezone}"`);
  }

  const csrfSecret =
    typeof env.CSRF_SECRET === 'string' ? env.CSRF_SECRET.trim() : '';
  const minSecretLength = nodeEnv === 'production' ? 32 : 16;
  if (csrfSecret.length < minSecretLength) {
    throw new Error(
      `CSRF_SECRET must be at least ${minSecretLength} characters long`,
    );
  }

  const sessionCookieName =
    typeof env.SESSION_COOKIE_NAME === 'string' &&
    env.SESSION_COOKIE_NAME.trim() !== ''
      ? env.SESSION_COOKIE_NAME.trim()
      : 'taskflow_session';

  if (sessionCookieName.startsWith('__Host-') && nodeEnv !== 'production') {
    throw new Error(
      '__Host- cookie prefix requires HTTPS and should only be used in production',
    );
  }

  const rawTtl =
    env.SESSION_TTL_HOURS !== undefined && env.SESSION_TTL_HOURS !== ''
      ? String(env.SESSION_TTL_HOURS)
      : '24';
  const sessionTtlHours = Number(rawTtl);
  if (
    !Number.isInteger(sessionTtlHours) ||
    sessionTtlHours < 1 ||
    sessionTtlHours > 168
  ) {
    throw new Error(
      `SESSION_TTL_HOURS must be an integer between 1 and 168; got "${rawTtl}"`,
    );
  }

  const rawTrustProxy =
    typeof env.TRUST_PROXY === 'string'
      ? env.TRUST_PROXY.trim().toLowerCase()
      : 'false';
  if (rawTrustProxy !== 'true' && rawTrustProxy !== 'false' && rawTrustProxy !== '') {
    throw new Error(`TRUST_PROXY must be "true" or "false"; got "${rawTrustProxy}"`);
  }
  const trustProxy = rawTrustProxy === 'true';

  return {
    nodeEnv,
    port,
    databaseUrl,
    directUrl,
    allowedOrigins,
    appTimezone,
    csrfSecret,
    sessionCookieName,
    sessionTtlHours,
    trustProxy,
  };
}
