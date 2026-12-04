import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, inject } from 'vue';
import { type Router } from 'vue-router';

import { createTestingPinia } from '@pinia/testing';
import { mount } from '@vue/test-utils';
import axios from 'axios';

import { accountServiceKey, type default as AccountService } from '@/account/account.service';
import { type CurrentAccount } from '@/config/injection-keys';

import { useAccount, useCurrentAccount } from './account';

describe('account', () => {
  let router: { beforeResolve: ReturnType<typeof vi.fn> };
  let account: ReturnType<typeof useAccount>;
  let injected: {
    accountService?: AccountService;
    currentAccount?: CurrentAccount;
  };

  beforeEach(() => {
    createTestingPinia({ stubActions: false });
    router = { beforeResolve: vi.fn() };
    vi.spyOn(axios.interceptors.request, 'use');
    vi.spyOn(axios.interceptors.response, 'use');

    const Child = defineComponent({
      setup() {
        injected = {
          accountService: inject(accountServiceKey),
          currentAccount: useCurrentAccount(),
        };
        return () => null;
      },
    });
    mount(
      defineComponent({
        components: { Child },
        setup() {
          account = useAccount({ router: router as unknown as Router });
        },
        template: '<Child />',
      }),
    );
  });

  it('should guard the routes and handle the errors of the server', () => {
    expect(router.beforeResolve).toHaveBeenCalledExactlyOnceWith(expect.any(Function));
    expect(axios.interceptors.request.use).toHaveBeenCalledOnce();
    expect(axios.interceptors.response.use).toHaveBeenCalledOnce();
  });

  it('should provide the account service and the current account', () => {
    expect(injected.accountService).toBe(account.accountService);
    expect(injected.currentAccount!.authenticated.value).toBe(false);
    expect(injected.currentAccount!.username.value).toBeUndefined();

    account.store.setAuthentication({ login: 'user' } as any);

    expect(injected.currentAccount!.authenticated.value).toBe(true);
    expect(account.authenticated.value).toBe(true);
    expect(injected.currentAccount!.username.value).toBe('user');
    expect(injected.currentAccount!.account.value).toBe(account.store.account);
  });

  it('should tell whether the user has any of the authorities', () => {
    expect(injected.currentAccount!.hasAnyAuthority('ROLE_USER')).toBe(false);

    account.store.setAuthentication({ login: 'user', authorities: ['ROLE_USER'] } as any);

    expect(injected.currentAccount!.hasAnyAuthority('ROLE_USER')).toBe(true);
    expect(injected.currentAccount!.hasAnyAuthority(['ROLE_ADMIN', 'ROLE_USER'])).toBe(true);
    expect(injected.currentAccount!.hasAnyAuthority(['ROLE_ADMIN'])).toBe(false);
  });
});

describe('useCurrentAccount', () => {
  it('should throw out of an application setting the account up', () => {
    expect(() => createApp({}).runWithContext(() => useCurrentAccount())).toThrow('useAccount');
  });
});
