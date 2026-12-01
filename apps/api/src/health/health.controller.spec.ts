import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns liveness status', () => {
    const controller = new HealthController();
    const res = controller.getLiveness();
    expect(res.status).toBe('ok');
    expect(res.service).toBe('taskflow-api');
    expect(typeof res.timestamp).toBe('string');
  });

  it('returns readiness status', () => {
    const controller = new HealthController();
    const res = controller.getReadiness();
    expect(res.status).toBe('ready');
    expect(res.checks.config).toBe('ok');
  });
});
