import { type Router } from 'vue-router';

import { type AxiosError } from 'axios';

import type AccountService from './account.service';

/**
 * What an error of the server does to the session: a 401 signs the user out and asks for a new authentication.
 */
export const createUnauthorizedHandler = ({ accountService, router }: { accountService: AccountService; router: Router }) => {
  // The 401s of the requests in parallel come before the login is reached: the first one leaves for it.
  let loginNavigation: Promise<unknown> | undefined;
  return (error: AxiosError) => {
    const url = error.response?.config?.url;
    const status = error.status ?? error.response?.status;
    if (status === 401) {
      // Only a session that was authenticated has expired.
      const sessionExpired = accountService.authenticated;
      accountService.logout();
      if (!url?.endsWith('api/account') && !url?.endsWith('api/authenticate')) {
        // Ask for a new authentication
        const { fullPath, path } = router.currentRoute.value;
        if (path !== '/login' && !loginNavigation) {
          loginNavigation = router.push({ path: '/login', query: { redirect: fullPath }, state: { sessionExpired } }).finally(() => {
            loginNavigation = undefined;
          });
        }
      }
    }
    // The caller fails, a 401 left out of its alerts.
    return Promise.reject(error);
  };
};
