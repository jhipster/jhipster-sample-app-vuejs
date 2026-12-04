import { type InjectionKey } from 'vue';

import axios, { type AxiosInstance, type AxiosResponse } from 'axios';

export default class ActivateService {
  private readonly axios: AxiosInstance;

  constructor() {
    this.axios = axios;
  }

  activateAccount(key: string | null): Promise<AxiosResponse<void>> {
    return this.axios.get(`api/activate?key=${key}`);
  }
}

export const activateServiceKey: InjectionKey<ActivateService> = Symbol.for('jhipster:activateService');
