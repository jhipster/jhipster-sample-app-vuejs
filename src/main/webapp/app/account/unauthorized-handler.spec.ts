import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type Router } from 'vue-router';

import { type AxiosError } from 'axios';

import type AccountService from './account.service';
import { createUnauthorizedHandler } from './unauthorized-handler';

const error = (status: number, url = 'api/foos') => ({ status, response: { status, config: { url } } }) as unknown as AxiosError;

describe('unauthorized handler', () => {
  let accountService: { logout: ReturnType<typeof vi.fn>; authenticated: boolean };
  let router: { currentRoute: { value: { fullPath: string; path: string } }; push: ReturnType<typeof vi.fn> };
  const handler = (axiosError: AxiosError) =>
    createUnauthorizedHandler({
      accountService: accountService as unknown as AccountService,
      router: router as unknown as Router,
    })(axiosError);

  beforeEach(() => {
    accountService = { logout: vi.fn(), authenticated: false };
    router = { currentRoute: { value: { fullPath: '/foo?page=2', path: '/foo' } }, push: vi.fn().mockResolvedValue(undefined) };
  });

  it('should sign the user out and ask for a new authentication on a 401', async () => {
    await expect(handler(error(401))).rejects.toMatchObject({ status: 401 });

    expect(accountService.logout).toHaveBeenCalledOnce();
    expect(router.push).toHaveBeenCalledWith({ path: '/login', query: { redirect: '/foo?page=2' }, state: { sessionExpired: false } });
  });

  it('should tell the login that the session of an authenticated user expired', async () => {
    accountService.authenticated = true;

    await expect(handler(error(401))).rejects.toMatchObject({ status: 401 });

    expect(router.push).toHaveBeenCalledWith({ path: '/login', query: { redirect: '/foo?page=2' }, state: { sessionExpired: true } });
  });

  it('should keep the expired session of a first 401 for the 401s of the requests in parallel', async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    router.push.mockReturnValueOnce(promise);
    accountService.authenticated = true;
    accountService.logout.mockImplementation(() => {
      accountService.authenticated = false;
    });
    const parallelHandler = createUnauthorizedHandler({
      accountService: accountService as unknown as AccountService,
      router: router as unknown as Router,
    });

    await expect(parallelHandler(error(401))).rejects.toMatchObject({ status: 401 });
    await expect(parallelHandler(error(401))).rejects.toMatchObject({ status: 401 });

    expect(router.push).toHaveBeenCalledExactlyOnceWith({
      path: '/login',
      query: { redirect: '/foo?page=2' },
      state: { sessionExpired: true },
    });

    // Once the navigation to the login settles, the guard is released: a new 401 leaves for the login again.
    resolve();
    await promise;
    await expect(parallelHandler(error(401))).rejects.toMatchObject({ status: 401 });
    expect(router.push).toHaveBeenCalledTimes(2);
  });

  it('should sign the user out without asking for an authentication when the account is the request', async () => {
    await expect(handler(error(401, 'api/account'))).rejects.toMatchObject({ status: 401 });

    expect(accountService.logout).toHaveBeenCalledOnce();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('should stay at the login page', async () => {
    router.currentRoute.value = { fullPath: '/login', path: '/login' };

    await expect(handler(error(401))).rejects.toMatchObject({ status: 401 });

    expect(router.push).not.toHaveBeenCalled();
  });

  it('should read the status of the response when the error has none', async () => {
    const withoutStatus = { response: { status: 401, config: { url: 'api/account' } } } as unknown as AxiosError;

    await expect(handler(withoutStatus)).rejects.toBe(withoutStatus);

    expect(accountService.logout).toHaveBeenCalledOnce();
  });

  it('should keep the session on another error', async () => {
    await expect(handler(error(403))).rejects.toMatchObject({ status: 403 });

    expect(accountService.logout).not.toHaveBeenCalled();
  });
});
