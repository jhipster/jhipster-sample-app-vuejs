import { type InjectionKey } from 'vue';

import axios, { type AxiosResponse } from 'axios';

import { type RequestOptions } from '@/composables';
import { entityUrl } from '@/shared/jhipster/entity-url';
import buildPaginationQueryOpts, { type PaginationQuery } from '@/utils/sorts';

import { type IBankAccountMySuffix } from './bank-account-my-suffix.model';

const baseApiUrl = 'api/bank-accounts';

export default class BankAccountMySuffixService {
  async find(id: string | number, { signal }: RequestOptions = {}): Promise<IBankAccountMySuffix> {
    const res = await axios.get(entityUrl(baseApiUrl, id), { signal });
    return res.data;
  }

  retrieve({ signal, ...paginationQuery }: PaginationQuery & RequestOptions = {}): Promise<AxiosResponse<IBankAccountMySuffix[]>> {
    const query = buildPaginationQueryOpts(paginationQuery);
    return axios.get(query ? `${baseApiUrl}?${query}` : baseApiUrl, { signal });
  }

  delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(entityUrl(baseApiUrl, id));
  }

  async create(entity: IBankAccountMySuffix): Promise<IBankAccountMySuffix> {
    const res = await axios.post(baseApiUrl, entity);
    return res.data;
  }

  async update(entity: IBankAccountMySuffix): Promise<IBankAccountMySuffix> {
    const res = await axios.put(entityUrl(baseApiUrl, entity.id!), entity);
    return res.data;
  }

  async partialUpdate(entity: IBankAccountMySuffix): Promise<IBankAccountMySuffix> {
    const res = await axios.patch(entityUrl(baseApiUrl, entity.id!), entity);
    return res.data;
  }
}

export const bankAccountServiceKey: InjectionKey<() => BankAccountMySuffixService> = Symbol.for('jhipster:bankAccountService');
