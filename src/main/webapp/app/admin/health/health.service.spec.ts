import { describe, expect, it, vi } from 'vitest';

import axios from 'axios';

import { healthEndpoint, toHealthChecks } from '@/shared/jhipster/health';
import { type HealthCheck } from '@/shared/jhipster/health.model';

import HealthService from './health.service';

vi.mock('@/shared/jhipster/health', () => ({ healthEndpoint: 'health', toHealthChecks: vi.fn() }));

describe('Health Service', () => {
  it('should get the checks of the health endpoint', async () => {
    const healthResponse = { response: 'of the backend' };
    const checks: HealthCheck[] = [{ id: 'db', label: { text: 'Database' }, status: { text: 'UP' }, healthy: true }];
    vi.mocked(toHealthChecks).mockReturnValue(checks);
    const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: healthResponse });

    await expect(new HealthService().checkHealth()).resolves.toEqual(checks);
    expect(toHealthChecks).toHaveBeenCalledWith(healthResponse);

    const { validateStatus } = get.mock.calls[0][1]!;
    expect(get.mock.calls[0][0]).toBe(healthEndpoint);
    expect([200, 503, 500].map(status => validateStatus!(status))).toEqual([true, true, false]);
  });
});
