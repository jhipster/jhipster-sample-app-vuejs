import { type InjectionKey } from 'vue';

import axios, { type AxiosResponse } from 'axios';

import { type RequestOptions } from '@/composables';
import { entityUrl } from '@/shared/jhipster/entity-url';
import buildPaginationQueryOpts, { type PaginationQuery } from '@/utils/sorts';

import { type IUserManagement } from './user-management.model';

const baseApiUrl = 'api/admin/users';

export default class UserManagementService {
  async find(login: string | number, { signal }: RequestOptions = {}): Promise<IUserManagement> {
    const res = await axios.get(entityUrl(baseApiUrl, login), { signal });
    return res.data;
  }

  retrieve({ signal, ...paginationQuery }: PaginationQuery & RequestOptions = {}): Promise<AxiosResponse<IUserManagement[]>> {
    const query = buildPaginationQueryOpts(paginationQuery);
    return axios.get(query ? `${baseApiUrl}?${query}` : baseApiUrl, { signal });
  }

  delete(login: string): Promise<AxiosResponse<void>> {
    return axios.delete(entityUrl(baseApiUrl, login));
  }

  async create(entity: IUserManagement): Promise<IUserManagement> {
    const res = await axios.post(baseApiUrl, entity);
    return res.data;
  }

  async update(entity: IUserManagement): Promise<IUserManagement> {
    const res = await axios.put(entityUrl(baseApiUrl, entity.login!), entity);
    return res.data;
  }

  async partialUpdate(entity: IUserManagement): Promise<IUserManagement> {
    const res = await axios.patch(entityUrl(baseApiUrl, entity.login!), entity);
    return res.data;
  }
}

export const userManagementServiceKey: InjectionKey<() => UserManagementService> = Symbol.for('jhipster:userManagementService');
