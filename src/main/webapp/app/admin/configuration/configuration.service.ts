import { type InjectionKey } from 'vue';

import axios from 'axios';

import { configurationEndpoints, toConfiguration } from '@/shared/jhipster/configuration';
import { type ConfigurationSection } from '@/shared/jhipster/configuration.model';

export default class ConfigurationService {
  async loadConfiguration(): Promise<ConfigurationSection[]> {
    const responses = await Promise.all(configurationEndpoints.map(endpoint => axios.get(endpoint)));
    return toConfiguration(responses.map(({ data }) => data));
  }
}

export const configurationServiceKey: InjectionKey<ConfigurationService> = Symbol.for('jhipster:configurationService');
