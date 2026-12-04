import { type InjectionKey } from 'vue';

import axios, { type AxiosResponse } from 'axios';

import { type RequestOptions } from '@/composables';
import { entityUrl } from '@/shared/jhipster/entity-url';
import buildPaginationQueryOpts, { type PaginationQuery } from '@/utils/sorts';

import { type IOperation } from './operation.model';

const baseApiUrl = 'api/operations';

export default class OperationService {
  async find(id: string | number, { signal }: RequestOptions = {}): Promise<IOperation> {
    const res = await axios.get(entityUrl(baseApiUrl, id), { signal });
    return res.data;
  }

  retrieve({ signal, ...paginationQuery }: PaginationQuery & RequestOptions = {}): Promise<AxiosResponse<IOperation[]>> {
    const query = buildPaginationQueryOpts(paginationQuery);
    return axios.get(query ? `${baseApiUrl}?${query}` : baseApiUrl, { signal });
  }

  delete(id: number): Promise<AxiosResponse<void>> {
    return axios.delete(entityUrl(baseApiUrl, id));
  }

  async create(entity: IOperation): Promise<IOperation> {
    const res = await axios.post(baseApiUrl, entity);
    return res.data;
  }

  async update(entity: IOperation): Promise<IOperation> {
    const res = await axios.put(entityUrl(baseApiUrl, entity.id!), entity);
    return res.data;
  }

  async partialUpdate(entity: IOperation): Promise<IOperation> {
    const res = await axios.patch(entityUrl(baseApiUrl, entity.id!), entity);
    return res.data;
  }
}

export const operationServiceKey: InjectionKey<() => OperationService> = Symbol.for('jhipster:operationService');
