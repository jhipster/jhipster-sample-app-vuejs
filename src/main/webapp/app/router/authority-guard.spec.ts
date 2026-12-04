import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type RouteLocationNormalized, START_LOCATION } from 'vue-router';

import type AccountService from '@/account/account.service';
import { type AccountStore } from '@/stores';

import { createAuthorityGuard } from './authority-guard';

const route = (path: string, authorities?: string[]) =>
  ({ path, fullPath: path, meta: { authorities } }) as unknown as RouteLocationNormalized;

describe('authority guard', () => {
  let accountService: { loadAccount: ReturnType<typeof vi.fn>; hasAnyAuthorityAndCheckAuth: ReturnType<typeof vi.fn> };
  let store: { authenticated: boolean };
  const guard = (to: RouteLocationNormalized, from: RouteLocationNormalized) =>
    (createAuthorityGuard({ accountService: accountService as unknown as AccountService, store: store as AccountStore }) as any)(to, from);

  beforeEach(() => {
    accountService = { loadAccount: vi.fn().mockResolvedValue(undefined), hasAnyAuthorityAndCheckAuth: vi.fn().mockReturnValue(true) };
    store = { authenticated: false };
  });

  it('should load the account on the first navigation', async () => {
    expect(await guard(route('/'), START_LOCATION)).toBe(true);

    expect(accountService.loadAccount).toHaveBeenCalledOnce();
  });

  it('should not load the account again', async () => {
    expect(await guard(route('/'), route('/other'))).toBe(true);

    expect(accountService.loadAccount).not.toHaveBeenCalled();
    expect(accountService.hasAnyAuthorityAndCheckAuth).not.toHaveBeenCalled();
  });

  it('should let the user in a route of an authority the user has', async () => {
    store.authenticated = true;

    expect(await guard(route('/admin/health', ['ROLE_ADMIN']), route('/'))).toBe(true);

    expect(accountService.hasAnyAuthorityAndCheckAuth).toHaveBeenCalledWith(['ROLE_ADMIN']);
  });

  it('should forbid a route of an authority the user does not have', async () => {
    store.authenticated = true;
    accountService.hasAnyAuthorityAndCheckAuth.mockReturnValue(false);

    expect(await guard(route('/admin/health', ['ROLE_ADMIN']), route('/'))).toEqual({ path: '/forbidden' });
  });

  it('should stay when coming from the forbidden page', async () => {
    store.authenticated = true;
    accountService.hasAnyAuthorityAndCheckAuth.mockReturnValue(false);

    expect(await guard(route('/admin/health', ['ROLE_ADMIN']), route('/forbidden'))).toBe(true);
  });

  it('should ask an anonymous user to sign in, to come back to the route', async () => {
    accountService.hasAnyAuthorityAndCheckAuth.mockReturnValue(false);

    expect(await guard(route('/admin/health', ['ROLE_ADMIN']), route('/'))).toEqual({
      path: '/login',
      query: { redirect: '/admin/health' },
    });
  });
});
