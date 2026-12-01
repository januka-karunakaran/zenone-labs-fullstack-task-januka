import { validateEnv } from './env.config';

describe('validateEnv', () => {
  const validBase = {
    NODE_ENV: 'development',
    PORT: '4000',
    DATABASE_URL: 'postgresql://taskflow:password@localhost:5432/taskflow',
    APP_ORIGIN: 'http://localhost:3000',
    APP_TIMEZONE: 'Asia/Colombo',
    CSRF_SECRET: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    SESSION_COOKIE_NAME: 'taskflow_session',
    SESSION_TTL_HOURS: '24',
    TRUST_PROXY: 'false',
  };

  it('accepts valid development configuration', () => {
    const config = validateEnv(validBase);
    expect(config.nodeEnv).toBe('development');
    expect(config.port).toBe(4000);
    expect(config.allowedOrigins).toEqual(['http://localhost:3000']);
    expect(config.appTimezone).toBe('Asia/Colombo');
    expect(config.trustProxy).toBe(false);
  });

  it('rejects wildcard APP_ORIGIN', () => {
    expect(() =>
      validateEnv({ ...validBase, APP_ORIGIN: '*' }),
    ).toThrow(/wildcard/);
  });

  it('requires explicit APP_ORIGIN and 32+ char CSRF_SECRET in production', () => {
    expect(() =>
      validateEnv({
        ...validBase,
        NODE_ENV: 'production',
        APP_ORIGIN: '',
      }),
    ).toThrow(/APP_ORIGIN/);

    expect(() =>
      validateEnv({
        ...validBase,
        NODE_ENV: 'production',
        CSRF_SECRET: 'short-secret-123456',
      }),
    ).toThrow(/32/);
  });

  it('rejects invalid timezone and invalid DATABASE_URL', () => {
    expect(() =>
      validateEnv({ ...validBase, APP_TIMEZONE: 'Mars/Olympus' }),
    ).toThrow(/APP_TIMEZONE/);

    expect(() =>
      validateEnv({ ...validBase, DATABASE_URL: 'mysql://localhost/db' }),
    ).toThrow(/DATABASE_URL/);
  });
});
