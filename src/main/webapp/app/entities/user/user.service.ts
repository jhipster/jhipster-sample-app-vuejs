import { type InjectionKey } from 'vue';

import axios, { type AxiosResponse } from 'axios';

import { type RequestOptions } from '@/composables';

import { type IUser } from './user.model';

const baseApiUrl = 'api/users';

export default class UserService {
  retrieve({ signal }: RequestOptions = {}): Promise<AxiosResponse<IUser[]>> {
    return axios.get(baseApiUrl, { signal });
  }
}

export const userServiceKey: InjectionKey<() => UserService> = Symbol.for('jhipster:userService');
