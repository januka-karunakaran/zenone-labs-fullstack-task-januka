process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://taskflow:taskflow_dev_password@localhost:5432/taskflow_test?schema=public';
process.env.DATABASE_URL_UNPOOLED =
  process.env.TEST_DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
process.env.APP_ORIGIN = process.env.APP_ORIGIN || 'http://localhost:3000';
process.env.APP_TIMEZONE = process.env.APP_TIMEZONE || 'Asia/Colombo';
process.env.CSRF_SECRET =
  process.env.CSRF_SECRET || 'test-csrf-secret-value-at-least-32-chars';
