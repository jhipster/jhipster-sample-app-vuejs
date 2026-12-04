import { type InjectionKey } from 'vue';

import axios, { type AxiosResponse } from 'axios';

export interface Registration {
  login?: string;
  email?: string;
  password?: string;
  langKey?: string;
}

export default class RegisterService {
  processRegistration(account: Registration): Promise<AxiosResponse<void>> {
    return axios.post('api/register', account);
  }
}

export const registerServiceKey: InjectionKey<RegisterService> = Symbol.for('jhipster:registerService');
