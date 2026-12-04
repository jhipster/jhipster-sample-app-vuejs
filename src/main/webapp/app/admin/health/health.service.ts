import { type InjectionKey } from 'vue';

import axios from 'axios';

import { healthEndpoint, toHealthChecks } from '@/shared/jhipster/health';
import { type HealthCheck } from '@/shared/jhipster/health.model';

export default class HealthService {
  async checkHealth(): Promise<HealthCheck[]> {
    // An unhealthy application answers with 503 and its health.
    const res = await axios.get(healthEndpoint, { validateStatus: status => status === 200 || status === 503 });
    return toHealthChecks(res.data);
  }
}

export const healthServiceKey: InjectionKey<HealthService> = Symbol.for('jhipster:healthService');
