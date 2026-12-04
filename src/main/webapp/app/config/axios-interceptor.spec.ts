import { beforeEach, describe, expect, it, vi } from 'vitest';

import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

import { AUTHENTICATION_TOKEN_KEY } from '@/shared/jhipster/constants';

import * as setupAxiosConfig from './axios-interceptor';

const mock = new MockAdapter(axios);

describe('Axios interceptor', () => {
  beforeEach(() => {
    axios.interceptors.request.clear();
    axios.interceptors.response.clear();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should use localStorage to provide bearer', () => {
    localStorage.setItem(AUTHENTICATION_TOKEN_KEY, 'auth');
    const result = setupAxiosConfig.onRequestSuccess({});

    expect(result.headers?.Authorization).toBe('Bearer auth');
    expect(result.url).toContain(SERVER_API_URL);
  });

  it('should use sessionStorage to provide bearer', () => {
    sessionStorage.setItem(AUTHENTICATION_TOKEN_KEY, 'auth');
    const result = setupAxiosConfig.onRequestSuccess({});

    expect(result.headers?.Authorization).toBe('Bearer auth');
    expect(result.url).toContain(SERVER_API_URL);
  });

  it('should not provide a bearer without a token', () => {
    const result = setupAxiosConfig.onRequestSuccess({ url: 'api/test' });

    expect(result.headers).toEqual({ 'Accept-Language': 'en' });
  });

  it('should add the bearer to the existing headers', () => {
    localStorage.setItem(AUTHENTICATION_TOKEN_KEY, 'auth');

    const result = setupAxiosConfig.onRequestSuccess({ url: 'api/test', headers: { Accept: 'application/json' } });

    expect(result.headers).toEqual({ Accept: 'application/json', 'Accept-Language': 'en', Authorization: 'Bearer auth' });
  });

  it('should send the language of the application from the first call', () => {
    expect(setupAxiosConfig.onRequestSuccess({ url: 'api/test' }).headers?.['Accept-Language']).toBe('en');
    expect(setupAxiosConfig.onRequestSuccess({ url: 'api/test', headers: { 'Accept-Language': 'xx' } }).headers?.['Accept-Language']).toBe(
      'xx',
    );
    localStorage.setItem('currentLanguage', 'not-a-language');
    expect(setupAxiosConfig.onRequestSuccess({ url: 'api/test' }).headers?.['Accept-Language']).toBe('en');
  });
});

describe('Axios errors interceptor', () => {
  beforeEach(() => {
    axios.interceptors.request.clear();
    axios.interceptors.response.clear();
  });

  it('should use callback on 401, 403 errors', async () => {
    const callback = vi.fn();

    setupAxiosConfig.setupAxiosInterceptors(callback, () => {});

    mock.onGet().reply(401);
    await axios('/api/test');
    expect(callback).toHaveBeenCalled();
  });
  it('should use callback on 50x errors', async () => {
    const callback = vi.fn();

    setupAxiosConfig.setupAxiosInterceptors(() => {}, callback);

    mock.onGet().reply(500);
    await axios('/api/test');
    expect(callback).toHaveBeenCalled();
  });
  it('should not use callback for errors different 50x, 401, 403', async () => {
    const callback = vi.fn();

    setupAxiosConfig.setupAxiosInterceptors(() => {}, callback);

    mock.onGet().reply(402);
    await expect(axios('/api/test')).rejects.toThrow();
    expect(callback).not.toHaveBeenCalled();
  });

  it('should pass the responses and the errors without a response', async () => {
    const callback = vi.fn();

    setupAxiosConfig.setupAxiosInterceptors(callback, callback);

    mock.reset();
    mock.onGet().replyOnce(200, 'ok');
    await expect(axios('/api/test')).resolves.toMatchObject({ data: 'ok' });
    mock.onGet().networkErrorOnce();
    await expect(axios('/api/test')).rejects.toThrow();
    expect(callback).not.toHaveBeenCalled();
  });
});
