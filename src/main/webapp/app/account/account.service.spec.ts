import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createTestingPinia } from '@pinia/testing';
import axios from 'axios';

import { AUTHENTICATION_TOKEN_KEY } from '@/shared/jhipster/constants';
import { type AccountStore, useStore } from '@/stores';

import AccountService from './account.service';

const resetStore = (store: AccountStore) => {
  store.logout();
  store.authenticate(null);
};

const axiosStub = {
  get: vi.spyOn(axios, 'get'),
  post: vi.spyOn(axios, 'post'),
};

createTestingPinia({ stubActions: false });
const store = useStore();

describe('Account Service test suite', () => {
  let accountService: AccountService;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(AUTHENTICATION_TOKEN_KEY, 'token');

    axiosStub.get.mockReset();
    resetStore(store);
  });

  it('should sign the user out', () => {
    accountService = new AccountService(store);
    store.setAuthentication({ login: 'user' } as any);

    accountService.logout();

    expect(store.authenticated).toBe(false);
    expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
  });

  it('should init service and do not retrieve account', async () => {
    axiosStub.get.mockResolvedValue({});

    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(store.logon).toBeNull();
    expect(accountService.authenticated).toBe(false);
    expect(store.account).toBeNull();
  });

  it('should init service and log out if already logged in before but no account found', async () => {
    axiosStub.get.mockResolvedValue({});
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(store.logon).toBeNull();
    expect(accountService.authenticated).toBe(false);
    expect(store.account).toBeNull();
  });

  it('should init service and log out if already logged in before but exception occurred', async () => {
    axiosStub.get.mockImplementation((...args: unknown[]) => {
      if (args[0] === 'api/account') return Promise.reject(new Error());
      return Promise.resolve({});
    });
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(accountService.authenticated).toBe(false);
    expect(store.account).toBeNull();
  });

  it('should init service and check for authority after retrieving account but getAccount failed', async () => {
    axiosStub.get.mockRejectedValue(new Error());
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(accountService.hasAnyAuthorityAndCheckAuth('USER')).toBe(false);
  });

  it('should init service and check for authority after retrieving account', async () => {
    axiosStub.get.mockResolvedValue({ status: 200, data: { authorities: ['USER'], langKey: 'en', login: 'ADMIN' } });
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(accountService.hasAnyAuthorityAndCheckAuth('USER')).toBe(true);
  });

  it('should init service as not authenticated and not return any authorities admin and not retrieve account', async () => {
    axiosStub.get.mockRejectedValue(new Error());
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(accountService.hasAnyAuthorityAndCheckAuth('ADMIN')).toBe(false);
  });

  it('should init service as not authenticated and not return authority user', async () => {
    axiosStub.get.mockRejectedValue(new Error());
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(accountService.hasAnyAuthorityAndCheckAuth('USER')).toBe(false);
  });

  it('should not load the account twice', async () => {
    localStorage.clear();
    sessionStorage.setItem(AUTHENTICATION_TOKEN_KEY, 'token');
    axiosStub.get.mockResolvedValue({ status: 200, data: { authorities: ['USER'], langKey: 'en', login: 'ADMIN' } });
    accountService = new AccountService(store);

    await accountService.loadAccount();
    await accountService.loadAccount();

    expect(axiosStub.get).toHaveBeenCalledOnce();
    sessionStorage.clear();
  });

  it('should wait for the account being loaded', async () => {
    axiosStub.get.mockResolvedValue({ status: 200, data: { authorities: ['USER'], langKey: 'en', login: 'ADMIN' } });
    accountService = new AccountService(store);

    await Promise.all([accountService.loadAccount(), accountService.loadAccount()]);

    expect(axiosStub.get).toHaveBeenCalledOnce();
  });

  it('should check any of the authorities', async () => {
    axiosStub.get.mockResolvedValue({ status: 200, data: { authorities: ['USER'], langKey: 'en', login: 'ADMIN' } });
    accountService = new AccountService(store);
    await accountService.loadAccount();

    expect(accountService.hasAnyAuthorityAndCheckAuth(['ADMIN', 'USER'])).toBe(true);
    expect(accountService.hasAnyAuthorityAndCheckAuth(['ADMIN'])).toBe(false);
  });
});
