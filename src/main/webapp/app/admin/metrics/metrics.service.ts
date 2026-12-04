import { type InjectionKey } from 'vue';

import axios from 'axios';

import { metricsEndpoints, toMetrics } from '@/shared/jhipster/metrics';
import { type MetricsSection } from '@/shared/jhipster/metrics.model';

export default class MetricsService {
  async getMetrics(): Promise<MetricsSection[]> {
    const responses = await Promise.all(metricsEndpoints.map(endpoint => axios.get(endpoint)));
    return toMetrics(responses.map(({ data }) => data));
  }
}

export const metricsServiceKey: InjectionKey<MetricsService> = Symbol.for('jhipster:metricsService');
