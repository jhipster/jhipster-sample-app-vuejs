import { type InjectionKey } from 'vue';

import axios from 'axios';

import { clearAuthenticationToken, getAuthenticationToken } from '@/account/authentication-token';
import { type IUser } from '@/entities/user/user.model';
import { type AccountStore } from '@/stores';

export default class AccountService {
  constructor(private readonly store: AccountStore) {}

  async retrieveAccount(): Promise<boolean> {
    try {
      const response = await axios.get<IUser>('api/account');
      if (response.status === 200 && response.data?.login) {
        const account = response.data;
        this.store.setAuthentication(account);
        return true;
      }
    } catch {
      // Ignore error
    }

    this.store.logout();
    return false;
  }

  /**
   * Signs the user out of the application: the account and the authentication token are forgotten.
   */
  logout(): void {
    clearAuthenticationToken();
    this.store.logout();
  }

  async loadAccount() {
    if (this.store.logon) {
      return this.store.logon;
    }
    const token = getAuthenticationToken();
    if (this.authenticated && this.userAuthorities && token) {
      return;
    }

    const promise = this.retrieveAccount();
    this.store.authenticate(promise);
    promise.then(() => this.store.authenticate(null));
    await promise;
  }

  hasAnyAuthorityAndCheckAuth(authorities: string | string[]): boolean {
    if (typeof authorities === 'string') {
      authorities = [authorities];
    }

    return this.checkAuthorities(authorities);
  }

  get authenticated(): boolean {
    return this.store.authenticated;
  }

  get userAuthorities(): string[] | undefined {
    return this.store.account?.authorities;
  }

  private checkAuthorities(authorities: string[]): boolean {
    return authorities.some(authority => this.userAuthorities?.includes(authority) ?? false);
  }
}

export const accountServiceKey: InjectionKey<AccountService> = Symbol.for('jhipster:accountService');
