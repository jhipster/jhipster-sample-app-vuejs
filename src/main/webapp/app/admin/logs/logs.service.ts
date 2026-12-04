import { type InjectionKey } from 'vue';

import axios, { type AxiosPromise } from 'axios';

import { loggersEndpoint, toLevelChange, toLogs } from '@/shared/jhipster/logs';
import { type Level, type Log } from '@/shared/jhipster/logs.model';

export default class LogsService {
  changeLevel(name: string, level: Level): AxiosPromise<void> {
    const { url, body } = toLevelChange(name, level);
    return axios.post(url, body);
  }

  async findAll(): Promise<Log[]> {
    const res = await axios.get(loggersEndpoint);
    return res.data ? toLogs(res.data) : [];
  }
}

export const logsServiceKey: InjectionKey<LogsService> = Symbol.for('jhipster:logsService');
