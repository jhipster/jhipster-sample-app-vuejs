import { type InjectionKey } from 'vue';

import axios, { type AxiosResponse } from 'axios';

import { type RequestOptions } from '@/composables';
import { entityUrl } from '@/shared/jhipster/entity-url';
import buildPaginationQueryOpts, { type PaginationQuery } from '@/utils/sorts';

import { type IAuthority } from './authority.model';

const baseApiUrl = 'api/authorities';

export default class AuthorityService {
  async find(name: string | number, { signal }: RequestOptions = {}): Promise<IAuthority> {
    const res = await axios.get(entityUrl(baseApiUrl, name), { signal });
    return res.data;
  }

  retrieve({ signal, ...paginationQuery }: PaginationQuery & RequestOptions = {}): Promise<AxiosResponse<IAuthority[]>> {
    const query = buildPaginationQueryOpts(paginationQuery);
    return axios.get(query ? `${baseApiUrl}?${query}` : baseApiUrl, { signal });
  }

  delete(name: string): Promise<AxiosResponse<void>> {
    return axios.delete(entityUrl(baseApiUrl, name));
  }

  async create(entity: IAuthority): Promise<IAuthority> {
    const res = await axios.post(baseApiUrl, entity);
    return res.data;
  }

  async update(entity: IAuthority): Promise<IAuthority> {
    const res = await axios.put(entityUrl(baseApiUrl, entity.name!), entity);
    return res.data;
  }

  async partialUpdate(entity: IAuthority): Promise<IAuthority> {
    const res = await axios.patch(entityUrl(baseApiUrl, entity.name!), entity);
    return res.data;
  }
}

export const authorityServiceKey: InjectionKey<() => AuthorityService> = Symbol.for('jhipster:authorityService');
